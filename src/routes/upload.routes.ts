import type { FastifyInstance } from "fastify";
import { handleFileUploads } from "../controllers/upload.controller.js";
import { authHandler } from "../hookHandlers/auth.handler.js";

export default function protectedFileUploads(fastify: FastifyInstance) {
  fastify.addHook("preHandler", authHandler);
  fastify.post("/upload-file", handleFileUploads);
}
