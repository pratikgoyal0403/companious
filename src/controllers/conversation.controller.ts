import { fastify, type FastifyReply, type FastifyRequest } from "fastify";
import type {
  IConversationMessageBody,
  IjwtPayload,
} from "../types/interfaces.js";
import {
  createNewConversation,
  deleteConversationById,
  getConversation,
} from "../services/conversation.service.js";
import {
  createNewMessage,
  deleteAllMessagesByConversation,
  getAllConversationMessages,
} from "../services/message.service.js";
import gemini from "../ai/gemini.js";
import AppError from "../Error/appError.js";
import { generateConversationTitle } from "../ai/openai.js";
import { MessageRoles } from "../types/enums.js";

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

  //   request.headers.connection = "Keep-Alive";
  //   request.headers["content-type"] = "text/event-stream";

  let { conversationId, message } = request.body as IConversationMessageBody;

  if (!conversationId) {
    try {
      const conversationTitle = await generateConversationTitle(
        request.server.openai,
        message,
      );

      conversationId = await createNewConversation(request.server, {
        userId: (request.user as any).id,
        title: conversationTitle,
      });
    } catch (error) {
      throw error;
    }
  }

  try {
    // const conversation = await getConversation(request.server, conversationId);

    // now conversation is created now i want to fetch all the messages
    const messages = await getAllConversationMessages(
      request.server,
      conversationId,
    );

    const messageForLLM = messages.map((message) => ({
      role: message.role.toLowerCase() as string,
      parts: [{ text: message.text }] as [{ text: string }],
    }));

    messageForLLM.push({ role: "user", parts: [{ text: message }] });
    // we have to save user message that user has requested - pending

    reply.hijack();
    reply.raw.writeHead(200, {
      connection: "Keep-Alive",
      "content-type": "text/event-stream",
      "Access-Control-Allow-Origin": "http://localhost:5173",
      "access-control-allow-methods": "GET POST PUT PATCH DELETE",
      "access-control-allow-credentials": "true",
      "cache-control": "no-cache",
    });

    await createNewMessage(request.server, {
      text: message,
      conversationId,
      role: MessageRoles.USER,
    });
    // then we will call LLM with all the messages
    const responseMessage = await gemini(
      request.server.genai,
      messageForLLM,
      reply.raw,
    );
    console.log("response message ", { responseMessage });
    if (responseMessage) {
      await createNewMessage(request.server, {
        text: responseMessage,
        conversationId,
        role: MessageRoles.MODEL,
      });
    }
    // after we get response from LLM we will save LLM's reply in db as well

    // repond to user with LLM reply
    // reply.code(200).send({
    //   success: true,
    //   message: "Message fetched",
    //   data: { conversation, response },
    // });
    reply.raw.end();
  } catch (error) {
    console.log("error", error);
    throw error;
  }
};

export const getConversationMessages = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const { conversationId } = request.params as { conversationId: string };

  if (!conversationId) throw new AppError("conversation Id is required", 400);

  try {
    const messages = await getAllConversationMessages(
      request.server,
      conversationId,
    );

    reply.code(200).send({
      success: true,
      message: "fetched conversation messages",
      data: messages,
    });
  } catch (error) {
    console.log("error ", error);
    throw error;
  }
};

export const deleteConversation = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const { conversationId } = request.params as { conversationId: string };

    await deleteConversationById(request.server, conversationId);
    await deleteAllMessagesByConversation(request.server, conversationId);
    reply
      .code(201)
      .send({ success: true, message: "conversation deleted succesfully" });
  } catch (error: any) {
    throw new AppError(error?.message || "error while deleting", 400);
  }
};
