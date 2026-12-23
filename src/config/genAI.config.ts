import { GoogleGenAI } from "@google/genai";
import type { FastifyInstance } from "fastify";
import type { IEnvVars } from "../types/interfaces.js";
import fastifyPlugin from "fastify-plugin";

async function GenAIConnector(fastify: FastifyInstance) {
  const env = fastify.getEnvs() as IEnvVars;
  const ai = new GoogleGenAI({ apiKey: env.GOOGLE_GEN_AI });
  fastify.decorate("genai", ai);
}

export default GenAIConnector;
