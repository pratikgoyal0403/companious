import type {
  FastifyInstance,
  FastifyPluginOptions,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import {
  login,
  revokeAccessToken,
  signup,
  userDetail,
} from "../controllers/auth.controller.js";
import AppError from "../Error/appError.js";
import {
  authHandler,
  refreshAuthHandler,
} from "../hookHandlers/auth.handler.js";

export function publicAuthRoutes(fastify: FastifyInstance) {
  fastify.post(
    "/login",
    {
      schema: {
        body: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string" },
            password: { type: "string" },
          },
        },
      },
    },
    login,
  );
  fastify.post(
    "/signup",
    {
      schema: {
        body: {
          type: "object",
          required: ["fullname", "email", "password", "comparePassword"],
          properties: {
            fullname: { type: "string" },
            email: { type: "string" },
            password: { type: "string" },
            comparePassword: { type: "string" },
          },
        },
      },
    },
    signup,
  );
}

export function protectedAuthRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", authHandler);
  fastify.get("/me", userDetail);
}

export function refreshRoutes(fastify: FastifyInstance) {
  fastify.addHook("preHandler", refreshAuthHandler);

  fastify.get("/revoke-access-token", revokeAccessToken);
}
