import type { FastifyInstance } from "fastify";
import authHandler from "../hookHandlers/auth.handler.js";
import { getUsersConversation } from "../controllers/conversation.controller.js";

export default function ProtectedConversations(fastify: FastifyInstance) {
  fastify.addHook("preHandler", authHandler);

  fastify.get("/conversations", getUsersConversation);
}
