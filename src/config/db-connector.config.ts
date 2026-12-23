import fastifyPlugin from "fastify-plugin";
import fastifyMongo from "@fastify/mongodb";
import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import type { IEnvVars } from "../types/interfaces.js";

function dbConnecter(fastify: FastifyInstance) {
  const env = fastify.getEnvs() as IEnvVars;

  fastify.register(fastifyMongo, {
    url: env.DB_URI,
  });
}

export default fastifyPlugin(dbConnecter);
