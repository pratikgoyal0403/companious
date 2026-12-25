import { api } from "./axios";

export interface ConversationMessage {
  id?: string;
  _id?: string;
  role: "user" | "assistant";
  content: string;
  codeBlock?: {
    language: string;
    code: string;
  };
}

export interface ConversationMessageDocument {
  _id?: string;
  id?: string;
  conversationId?: string;
  role: string;
  text?: string;
  content?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  codeBlock?: {
    language: string;
    code: string;
  };
}

export interface ConversationMessagesResponse {
  success: boolean;
  message: string;
  data: ConversationMessageDocument[];
}

export interface ConversationDocument {
  _id: string;
  userId?: string;
  title?: string;
  name?: string;
  subject?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  messages?: ConversationMessage[];
}

export interface ConversationsResponse {
  success: boolean;
  message: string;
  data: ConversationDocument[];
}

export interface NewMessagePayload {
  message: string;
  conversationId?: string;
}

export interface NewMessageStreamParams extends NewMessagePayload {
  onChunk?: (chunkText: string, fullText: string) => void;
}

export interface NewMessageResponse {
  success: boolean;
  message: string;
  data: {
    conversation: ConversationDocument | null;
    response?: string;
  };
}

export interface DeleteConversationResponse {
  success: boolean;
  message: string;
}

const extractDataFrames = (
  buffer: string,
  flush = false,
): { texts: string[]; rest: string } => {
  const texts: string[] = [];
  const parts = buffer.split("data: ");

  if (parts.length <= 1) {
    return { texts, rest: flush ? "" : buffer };
  }

  const completeCount = flush ? parts.length : parts.length - 1;
  let rest = flush ? "" : parts[parts.length - 1];

  for (let i = 1; i < completeCount; i++) {
    const raw = parts[i].trim();
    if (!raw || raw === "[DONE]") continue;
    try {
      const parsed = JSON.parse(raw) as { text?: string };
      if (typeof parsed?.text === "string") {
        texts.push(parsed.text);
      }
    } catch {
      if (!flush) {
        parts[i + 1] = `${parts[i]}data: ${parts[i + 1]}`;
        if (i + 1 === parts.length - 1) {
          rest = parts[i + 1];
        }
      }
    }
  }

  if (!flush && rest) {
    const trimmed = rest.trim();
    if (trimmed === "[DONE]") {
      rest = "";
    } else if (trimmed) {
      try {
        const parsed = JSON.parse(trimmed) as { text?: string };
        if (typeof parsed?.text === "string") {
          texts.push(parsed.text);
        }
        rest = "";
      } catch {
        // Incomplete JSON split across reads; wait for the next chunk.
      }
    }
  }

  return { texts, rest };
};

export const getConversations = async (): Promise<ConversationDocument[]> => {
  const { data } = await api.get<ConversationsResponse>("/conversations");
  return Array.isArray(data?.data) ? data.data : [];
};

export const getConversationMessages = async (
  conversationId: string,
): Promise<ConversationMessageDocument[]> => {
  const { data } = await api.get<ConversationMessagesResponse>(
    `/conversation/${encodeURIComponent(conversationId)}/messages`,
  );
  return Array.isArray(data?.data) ? data.data : [];
};

export const deleteConversation = async (
  conversationId: string,
): Promise<DeleteConversationResponse> => {
  const { data } = await api.delete<DeleteConversationResponse>(
    `/conversation/${encodeURIComponent(conversationId)}`,
  );
  return data;
};

export const sendNewMessage = async (
  payload: NewMessageStreamParams,
): Promise<string> => {
  const body = payload.conversationId
    ? { conversationId: payload.conversationId, message: payload.message }
    : { message: payload.message };

  const resp = await api.post("/new-message", body, {
    headers: {
      Accept: "text/event-stream",
    },
    adapter: "fetch",
    responseType: "stream",
  });

  if (resp.status !== 200) {
    throw new Error("Failed to stream message response.");
  }

  const stream = resp.data as ReadableStream<Uint8Array> | undefined;
  if (!stream || typeof stream.getReader !== "function") {
    throw new Error("Streaming response is not available.");
  }

  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let message = "";

  const processBuffer = (flush: boolean) => {
    const { texts, rest } = extractDataFrames(buffer, flush);
    buffer = rest;
    for (const chunkText of texts) {
      message += chunkText;
      payload.onChunk?.(chunkText, message);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    processBuffer(false);
  }

  buffer += decoder.decode();
  if (buffer) {
    processBuffer(true);
  }

  return message;
};
