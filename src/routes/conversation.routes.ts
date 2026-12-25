import type { FastifyInstance } from "fastify";
import { authHandler } from "../hookHandlers/auth.handler.js";
import {
  deleteConversation,
  getConversationMessages,
  getUsersConversation,
  newUserMessageHandler,
} from "../controllers/conversation.controller.js";

export default function ProtectedConversations(fastify: FastifyInstance) {
  fastify.addHook("preHandler", authHandler);

  fastify.get("/conversations", getUsersConversation);

  fastify.post(
    "/new-message",
    {
      schema: {
        body: {
          type: "object",
          required: ["message"],
          properties: {
            conversationId: { type: "string" },
            message: { type: "string" },
          },
        },
      },
    },
    newUserMessageHandler,
  );

  fastify.get(
    "/conversation/:conversationId/messages",
    {
      schema: {
        params: {
          type: "object",
          required: ["conversationId"],
          properties: {
            conversationId: { type: "string" },
          },
        },
      },
    },
    getConversationMessages,
  );

  fastify.delete(
    "/conversation/:conversationId",
    {
      schema: {
        params: {
          type: "object",
          required: ["conversationId"],
          properties: {
            conversationId: { type: "string" },
          },
        },
      },
    },
    deleteConversation,
  );
}
