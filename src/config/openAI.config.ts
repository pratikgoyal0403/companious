import type { FastifyInstance } from "fastify";
import { OpenAI } from "openai";
import type { IEnvVars } from "../types/interfaces.js";
import fastifyPlugin from "fastify-plugin";

async function openAIConnector(fastify: FastifyInstance) {
  const env = fastify.getEnvs<IEnvVars>();

  const ai = new OpenAI({ baseURL: env.OPENAI_URL, apiKey: env.OPENAI_KEY });

  fastify.decorate("openai", ai);
}

export default fastifyPlugin(openAIConnector, {
  name: "openAI-plugin",
});
