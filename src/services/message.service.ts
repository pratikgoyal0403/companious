import type { FastifyInstance } from "fastify";
import type { ICreateMessage } from "../types/interfaces.js";

export const createNewMessage = async (
  fastify: FastifyInstance,
  messageBody: ICreateMessage,
) => {
  const Messages = fastify.mongo.db?.collection("messages");
  try {
    const message = await Messages?.insertOne({
      ...messageBody,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return message?.insertedId;
  } catch (error) {
    throw error;
  }
};

export const getConversationMessages = async (
  fastify: FastifyInstance,
  conversationId: string,
) => {
  const Messages = fastify.mongo.db?.collection("messages");
  try {
    const messages = await Messages?.find({
      conversationId: new Object(conversationId),
    }).toArray();
    return messages;
  } catch (error) {
    throw error;
  }
};
