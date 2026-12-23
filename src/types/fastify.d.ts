import "fastify"; // Ensures this file is treated as a module augmentation
import type OpenAI from "openai";

export interface User {
  id: string;
  email: string;
  // role: 'admin' | 'user';
}

declare module "fastify" {
  interface FastifyRequest {
    user?: User; // Use optional (?) if not every route is authenticated
  }
  import { GoogleGenAI } from "@google/genai";

  interface FastifyInstance {
    genai: GoogleGenAI;
    openai: OpenAI;
  }
}
