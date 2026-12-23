import type { FastifyReply, FastifyRequest } from "fastify";
import type {
  IConversationMessageBody,
  IjwtPayload,
} from "../types/interfaces.js";
import {
  createNewConversation,
  getConversation,
} from "../services/conversation.service.js";

export const getUsersConversation = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const Conversations = request.server.mongo.db?.collection("conversations");

  try {
    const conversations = await Conversations?.find({
      userId: (request.user as IjwtPayload).id,
    }).toArray();

    reply.code(200).send({
      success: true,
      message: "fetched user conversations",
      data: conversations,
    });
  } catch (error) {
    throw error;
  }
};

export const newUserMessageHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  // this controller will check if this message is part of a conversation or not
  // 1. if conversation Id is not present in body then we will create a conversation
  const Conversations = request.server.mongo.db?.collection("conversations");

  let { conversationId, message } = request.body as IConversationMessageBody;

  if (!conversationId) {
    try {
      conversationId = await createNewConversation(request.server, {
        userId: (request.user as any).id,
      });
    } catch (error) {
      throw error;
    }
  }

  try {
    const conversation = await getConversation(request.server, conversationId);
    // now conversation is created now i want to fetch all the messages
  } catch (error) {
    throw error;
  }
};
