import type { ObjectId } from "@fastify/mongodb";

export interface IjwtPayload {
  id: string;
  email: string;
}

export interface IEnvVars {
  DB_URI: string;
  GOOGLE_GEN_AI: string;
  JWT_SECRET: string;
  ACCESS_TOKEN_EXPIRY: string;
  REFRESH_TOKEN_EXPIRY: string;
  COOKIE_SECRET: string;
}

export interface ICreateConversation {
  userId: string;
}

export interface IConversationMessageBody {
  conversationId?: string;
  message: string;
}

export interface ICreateMessage {
  text: string;
  conversationId: ObjectId;
}

export interface IMessage {
  text: string;
}
