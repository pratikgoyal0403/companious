import { GoogleGenAI } from "@google/genai";
import type { FastifyInstance } from "fastify";
import type { IEnvVars } from "../types/interfaces.js";
import fastifyPlugin from "fastify-plugin";

async function GenAIConnector(fastify: FastifyInstance) {
  const env = fastify.getEnvs() as IEnvVars;

  const ai = new GoogleGenAI({ apiKey: env.GOOGLE_API_KEY });

  fastify.decorate("genai", ai);
}

export default fastifyPlugin(GenAIConnector, {
  name: "gemini-plugin",
});
