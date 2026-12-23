import type { GoogleGenAI } from "@google/genai";
import type { IMessage } from "../types/interfaces.js";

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
  conversations: IMessage[],
) {
  try {
    const response = await genai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: conversations,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    console.log(response.text);
    return response.text;
  } catch (error) {
    throw error;
  }
}
