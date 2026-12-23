import type { FastifyReply, FastifyRequest } from "fastify";
import AppError from "../Error/appError.js";
import type { IjwtPayload } from "../types/interfaces.js";
import { ObjectId } from "@fastify/mongodb";

export default function authHandler(
  request: FastifyRequest,
  reply: FastifyReply,
  done: any,
) {
  try {
    const decodedData = request.server.jwt.verify(
      request.cookies.companious_refresh as string,
    ) as IjwtPayload;
    console.log("decoded data: ", decodedData);
    request.user = { ...decodedData, id: new ObjectId(decodedData.id) };
    done();
  } catch (error: any) {
    throw new AppError(error?.message || "refresh token expired", 401);
  }
}
