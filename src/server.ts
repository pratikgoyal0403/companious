import "dotenv/config";
import Fastify, {
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import fastifyJwt from "@fastify/jwt";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import fastifyEnv from "@fastify/env";
import fastifyRedis from "@fastify/redis";
import {
  protectedAuthRoutes,
  publicAuthRoutes,
  refreshRoutes,
} from "./routes/auth.routes.js";
import dbConnecter from "./config/db-connector.config.js";
import geminiPlugin from "./config/genAI.config.js";
import AppError from "./Error/appError.js";
import ProtectedConversations from "./routes/conversation.routes.js";
import type { IEnvVars } from "./types/interfaces.js";
import openAIConfig from "./config/openAI.config.js";
import protectedFileUploads from "./routes/upload.routes.js";
import setupFileUpload from "./config/upload.config.js";
import registerBullMqWorkers from "./config/bullMq.config.js";

const fastify = Fastify({});

fastify.get("/health", async (req, res) => {
  // res.hijack();

  // res.raw.writeHead(200, {
  //   connection: "Keep-Alive",
  //   "content-type": "text/event-stream",
  //   "Access-Control-Allow-Origin": "http://localhost:5173",
  //   "access-control-allow-methods": "GET POST PUT PATCH DELETE",
  //   "access-control-allow-credentials": "true",
  //   "cache-control": "no-cache",
  // });

  // await new Promise((resolve, reject) => {
  //   setTimeout(() => {
  //     res.raw.write(`data: ${JSON.stringify({ text: "hello there! " })}\n\n`);
  //     resolve("");
  //   }, 500);
  // });
  // await new Promise((resolve, reject) => {
  //   setTimeout(() => {
  //     res.raw.write(
  //       `data: ${JSON.stringify({ text: "how can i help you today " })}\n\n`,
  //     );
  //     resolve("");
  //   }, 500);
  // });

  // res.raw.end();

  res.send({
    message: "server is healthy and running at port 8k",
    dirname: __dirname,
  });
});

fastify.register(setupFileUpload(), {
  limits: {
    files: 1,
    fileSize: 1000000000, // ~ 1GB
  },
});

await fastify.register(fastifyEnv, {
  dotenv: true,
  schema: {
    type: "object",
    required: ["DB_URI", "JWT_SECRET"],
    properties: {
      DB_URI: { type: "string" },
      GOOGLE_API_KEY: { type: "string" },
      REFRESH_TOKEN_EXPIRY: { type: "string" },
      ACCESS_TOKEN_EXPIRY: { type: "string" },
      JWT_SECRET: { type: "string" },
      COOKIE_SECRET: { type: "string" },
      OPENAI_URL: { type: "string" },
      OPENAI_KEY: { type: "string" },
      TAVILY_API_KEY: { type: "string" },
    },
  },
});

await fastify.register(fastifyCors, {
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  origin: "http://localhost:5173",
});
await fastify.register(dbConnecter);
await fastify.register(geminiPlugin);
await fastify.register(openAIConfig);

await fastify.register(fastifyJwt, {
  secret: fastify.getEnvs<IEnvVars>().JWT_SECRET,
});

await fastify.register(fastifyCookie, {
  secret: fastify.getEnvs<IEnvVars>().COOKIE_SECRET,
  parseOptions: {
    httpOnly: true,
  },
});

fastify.register(fastifyRedis, {
  url: "redis://localhost:6379",
});

fastify.register(publicAuthRoutes);
fastify.register(protectedAuthRoutes);
fastify.register(refreshRoutes);
fastify.register(ProtectedConversations);

fastify.register(protectedFileUploads);

fastify.setErrorHandler(
  (error: AppError, request: FastifyRequest, reply: FastifyReply) => {
    console.log("set error handler ", error);
    reply.code(error.code).send({
      success: false,
      message: error.message || "something went wrong",
    });
  },
);

fastify.addHook("onReady", (done: any) => {
  registerBullMqWorkers(fastify.redis);
  done();
});

fastify.listen({ port: 8000 }, (error, address) => {
  console.log("server is running ", { error, address });
});
