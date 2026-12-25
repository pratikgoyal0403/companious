import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteConversation,
  getConversationMessages,
  getConversations,
  sendNewMessage,
  type ConversationDocument,
  type ConversationMessage,
  type ConversationMessageDocument,
  type DeleteConversationResponse,
  type NewMessageStreamParams,
} from "../api/conversation.api";

export const CONVERSATIONS_QUERY_KEY = ["conversations"] as const;

export const conversationMessagesQueryKey = (conversationId: string) =>
  ["conversations", conversationId, "messages"] as const;

export type ConversationGroup =
  | "Today"
  | "Yesterday"
  | "Previous 7 Days"
  | "Older"
  | "Recent";

export interface NormalizedMessage extends ConversationMessage {
  id: string;
}

export interface NormalizedConversation {
  id: string;
  title: string;
  group: ConversationGroup;
  messages: NormalizedMessage[];
}

const getGroupFromDate = (value?: string | Date): ConversationGroup => {
  if (!value) return "Recent";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ).getTime();

  const diffDays = Math.round(
    (startOfToday - startOfDate) / (1000 * 60 * 60 * 24)
  );

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Older";
};

const normalizeRole = (role?: string): "user" | "assistant" => {
  return role?.toUpperCase() === "USER" ? "user" : "assistant";
};

const normalizeMessage = (
  doc: ConversationMessageDocument,
  fallbackId: string
): NormalizedMessage => ({
  id: String(doc._id ?? doc.id ?? fallbackId),
  role: normalizeRole(doc.role),
  content: doc.text ?? doc.content ?? "",
  ...(doc.codeBlock ? { codeBlock: doc.codeBlock } : {}),
});

const normalizeConversation = (
  doc: ConversationDocument
): NormalizedConversation => {
  const title =
    doc.title?.trim() ||
    doc.name?.trim() ||
    doc.subject?.trim() ||
    "Untitled conversation";

  const timestamp = doc.updatedAt ?? doc.createdAt;
  const messages = Array.isArray(doc.messages)
    ? doc.messages.map((msg, index) => ({
        ...msg,
        id: msg.id ?? msg._id ?? `${doc._id}-msg-${index}`,
      }))
    : [];

  return {
    id: String(doc._id),
    title,
    group: getGroupFromDate(timestamp),
    messages,
  };
};

export function useConversationsQuery() {
  return useQuery<ConversationDocument[], unknown, NormalizedConversation[]>({
    queryKey: CONVERSATIONS_QUERY_KEY,
    queryFn: getConversations,
    select: (docs) => docs.map(normalizeConversation),
  });
}

export function useConversationMessagesQuery(conversationId: string | null) {
  return useQuery<
    ConversationMessageDocument[],
    unknown,
    NormalizedMessage[]
  >({
    queryKey: conversationMessagesQueryKey(conversationId ?? ""),
    queryFn: () => getConversationMessages(conversationId!),
    enabled: Boolean(conversationId),
    staleTime: 0,
    refetchOnMount: "always",
    select: (docs) =>
      docs.map((doc, index) =>
        normalizeMessage(doc, `${conversationId}-msg-${index}`)
      ),
  });
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation<string, unknown, NewMessageStreamParams>({
    mutationKey: ["conversations", "new-message"],
    mutationFn: sendNewMessage,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_QUERY_KEY,
        exact: true,
      });
    },
  });
}

export function useDeleteConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation<DeleteConversationResponse, unknown, string>({
    mutationKey: ["conversations", "delete"],
    mutationFn: deleteConversation,
    onSuccess: (_data, conversationId) => {
      queryClient.removeQueries({
        queryKey: conversationMessagesQueryKey(conversationId),
      });
      queryClient.setQueryData<ConversationDocument[]>(
        CONVERSATIONS_QUERY_KEY,
        (old) =>
          Array.isArray(old)
            ? old.filter((doc) => String(doc._id) !== conversationId)
            : old,
      );
      void queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_QUERY_KEY,
        exact: true,
      });
    },
  });
}
