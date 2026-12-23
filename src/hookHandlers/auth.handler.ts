import type { FastifyReply, FastifyRequest } from "fastify";
import AppError from "../Error/appError.js";
import type { IjwtPayload } from "../types/interfaces.js";
import { ObjectId } from "@fastify/mongodb";

export function refreshAuthHandler(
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
    console.log("error ", error);
    throw new AppError(error?.message || "refresh token expired", 401);
  }
}
export function authHandler(
  request: FastifyRequest,
  reply: FastifyReply,
  done: any,
) {
  try {
    const decodedData = request.server.jwt.verify(
      request.cookies.companious_access as string,
    ) as IjwtPayload;
    console.log("decoded data: ", decodedData);
    request.user = { ...decodedData, id: new ObjectId(decodedData.id) };
    done();
  } catch (error: any) {
    console.log("error ", error);
    throw new AppError(error?.message || "access token expired", 401);
  }
}
