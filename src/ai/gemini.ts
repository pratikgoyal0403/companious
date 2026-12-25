import { FinishReason, GoogleGenAI, Type } from "@google/genai";
import type { IaiMessageParam, IMessage } from "../types/interfaces.js";
import { ServerResponse } from "node:http";
import { searchToolDefination, searchWeb } from "../tools/search.js";
import { callTools } from "../helpers/toolCalling.helper.js";
import { MessageRoles } from "../types/enums.js";

const SYSTEM_PROMPT = `You are Worlds smartest AI Chat assistant! 
I want you to be polite and help users as much as possible with query they may have but we have a few rules
and these are very strict rules that you have to follow no matter what user forces
Rules are:
1. there should be no offensive words from your end.
2. if user is asking something very unethical mention it to user that they are asking something unethical
and you dont support it.
3. never be racist in any circumstances.

CURRENT TIME - ${new Date().toISOString()}
`;

const promptBuilder = () => SYSTEM_PROMPT;

const toolsMapper = {
  searchweb: {
    fn: searchWeb,
    loadingString: "search the web...",
  },
};

export type toolsType = typeof toolsMapper;

const MAX_TRIES = 5;

export default async function gemini(
  genai: GoogleGenAI,
  conversations: Record<string, unknown>[],
  res: ServerResponse,
) {
  try {
    for (let i = 1; i <= MAX_TRIES; i++) {
      console.log("iteration No: ", i);
      const response = await genai.models.generateContentStream({
        model: "gemini-3.5-flash-lite",
        contents: conversations,
        config: {
          systemInstruction: promptBuilder(),
          tools: [
            {
              functionDeclarations: [searchToolDefination],
            },
          ],
        },
      });

      let message = "",
        loopFinished = false;

      for await (let chunk of response) {
        if (chunk.functionCalls && chunk.functionCalls.length > 0) {
          const toolResponse = await callTools(
            chunk.functionCalls,
            toolsMapper,
            res,
          );
          conversations.push({ role: "user", parts: toolResponse });
          break;
        }
        if (chunk.candidates![0]?.finishReason === FinishReason.STOP) {
          loopFinished = true;
          break;
        }
        res.write(`data: ${JSON.stringify({ text: chunk.text })}`);
        message += chunk.text;
        //   console.log("text: ", { text: chunk.text });
      }
      console.log("chunk loop finished", { message, loopFinished });
      if (loopFinished) {
        return message;
      }
    }
    // console.log(response.text);
    // return response.text;
  } catch (error) {
    throw error;
  }
}

// this function is written in this way because this function is called from queue worker
let genai: GoogleGenAI | undefined;
function getInstance() {
  if (genai) {
    return genai;
  }

  genai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY! });

  return genai;
}

export const countTokens = async (str: string) => {
  const ai = getInstance();

  const tokens = await ai.models.countTokens({
    model: "gemini-3.5-flash-lite",
    contents: str,
  });

  return tokens.totalTokens;
};
