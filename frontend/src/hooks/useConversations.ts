import { useQuery } from "@tanstack/react-query";
import {
  getConversations,
  type ConversationDocument,
  type ConversationMessage,
} from "../api/conversation.api";

export const CONVERSATIONS_QUERY_KEY = ["conversations"] as const;

export type ConversationGroup =
  | "Today"
  | "Yesterday"
  | "Previous 7 Days"
  | "Older"
  | "Recent";

export interface NormalizedConversation {
  id: string;
  title: string;
  group: ConversationGroup;
  messages: Array<ConversationMessage & { id: string }>;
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
