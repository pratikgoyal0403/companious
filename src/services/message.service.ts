import type { FastifyInstance } from "fastify";
import type { ICreateMessage } from "../types/interfaces.js";
import { ObjectId } from "@fastify/mongodb";

export const createNewMessage = async (
  fastify: FastifyInstance,
  messageBody: ICreateMessage,
) => {
  const Messages = fastify.mongo.db?.collection("messages");
  try {
    const message = await Messages?.insertOne({
      ...messageBody,
      conversationId: new ObjectId(messageBody.conversationId),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return message?.insertedId;
  } catch (error) {
    throw error;
  }
};

export const getAllConversationMessages = async (
  fastify: FastifyInstance,
  conversationId: string,
) => {
  const Messages = fastify.mongo.db?.collection("messages");
  try {
    const messages = await Messages?.find({
      conversationId: new ObjectId(conversationId),
    }).toArray();
    console.log("conversation Id", messages);
    return messages || [];
  } catch (error) {
    throw error;
  }
};

export const deleteAllMessagesByConversation = async (
  fastify: FastifyInstance,
  conversationId: string,
) => {
  const Messages = fastify.mongo.db?.collection("messages");
  try {
    const messages = await Messages?.deleteMany({
      conversationId: new ObjectId(conversationId),
    });
    return true;
  } catch (error) {
    throw error;
  }
};
