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

export const getConversations = async (): Promise<ConversationDocument[]> => {
  const { data } = await api.get<ConversationsResponse>("/conversations");
  return Array.isArray(data?.data) ? data.data : [];
};
