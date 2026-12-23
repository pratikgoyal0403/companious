import { FinishReason, type GoogleGenAI } from "@google/genai";
import type { IaiMessageParam, IMessage } from "../types/interfaces.js";
import { ServerResponse } from "node:http";

const SYSTEM_PROMPT = `You are Worlds smartest AI Chat assistant! 
I want you to be polite and help users as much as possible with query they may have but we have a few rules
and these are very strict rules that you have to follow no matter what user forces
Rules are:
1. there should be no offensive words from your end.
2. if user is asking something very unethical mention it to user that they are asking something unethical
and you dont support it.
3. never be racist in any circumstances.

`;

export default async function gemini(
  genai: GoogleGenAI,
  conversations: IaiMessageParam[],
  res: ServerResponse,
) {
  try {
    const response = await genai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: conversations,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    let message = "";

    for await (let chunk of response) {
      if (chunk.candidates![0]?.finishReason === FinishReason.STOP) {
        break;
      }
      res.write(`data: ${JSON.stringify({ text: chunk.text })}`);
      message += chunk.text;
      //   console.log("text: ", { text: chunk.text });
    }

    // console.log(response.text);
    // return response.text;
    return message;
  } catch (error) {
    throw error;
  }
}
