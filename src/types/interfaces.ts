import type { ObjectId } from "@fastify/mongodb";
import type { MessageRoles } from "./enums.js";

export interface IjwtPayload {
  id: string;
  email: string;
}

export interface IEnvVars {
  DB_URI: string;
  GOOGLE_API_KEY: string;
  JWT_SECRET: string;
  ACCESS_TOKEN_EXPIRY: string;
  REFRESH_TOKEN_EXPIRY: string;
  COOKIE_SECRET: string;
  OPENAI_URL: string;
  OPENAI_KEY: string;
  TAVILY_API_KEY: string;
}

export interface ICreateConversation {
  userId: string;
  title: string;
}

export interface IConversationMessageBody {
  conversationId?: string;
  message: string;
}

export interface ICreateMessage {
  text: string;
  conversationId: string;
  role: MessageRoles;
}

export interface IMessage {
  text: string;
}

export interface IaiMessageParam {
  role: string;
  parts: [{ text: string }];
}
