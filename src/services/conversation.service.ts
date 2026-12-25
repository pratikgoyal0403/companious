import type { FastifyInstance } from "fastify";
import type { ICreateConversation } from "../types/interfaces.js";
import { ObjectId } from "@fastify/mongodb";

export const createNewConversation = async (
  fastify: FastifyInstance,
  conversationBody: ICreateConversation,
) => {
  const Conversations = fastify.mongo.db?.collection("conversations");
  try {
    const insertedConversation = await Conversations?.insertOne({
      ...conversationBody,
      userId: new ObjectId(conversationBody.userId),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return String(insertedConversation?.insertedId);
  } catch (error) {
    throw error;
  }
};
export const getConversation = async (
  fastify: FastifyInstance,
  conversationId: string,
) => {
  const Conversations = fastify.mongo.db?.collection("conversations");
  try {
    const conversation = await Conversations?.findOne({
      _id: new ObjectId(conversationId),
    });

    return conversation;
  } catch (error) {
    throw error;
  }
};

export const deleteConversationById = async (
  fastify: FastifyInstance,
  conversationId: string,
) => {
  const Conversations = fastify.mongo.db?.collection("conversations");
  try {
    await Conversations?.deleteOne({ _id: new ObjectId(conversationId) });
    return true;
  } catch (error) {
    throw error;
  }
};
