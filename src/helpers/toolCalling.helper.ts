import type { FunctionCall } from "@google/genai";
import type { ServerResponse } from "node:http";
import type { toolsType } from "../ai/gemini.js";

export const callTools = async (
  functionCalls: FunctionCall[],
  toolsMapper: toolsType,
  res: ServerResponse,
) => {
  const toolsToCall = functionCalls.map((fncall) => ({
    id: fncall.id,
    fn: toolsMapper[fncall.name as keyof typeof toolsMapper].fn.bind(
      this as any,
      fncall.args!,
    ),
    loadingString:
      toolsMapper[fncall.name as keyof typeof toolsMapper].loadingString,
    name: fncall.name,
  }));
  const toolResponse: Record<string, unknown>[] = [];
  for (let tool of toolsToCall) {
    try {
      res.write(`data: ${JSON.stringify({ text: tool.loadingString })}`);
      const response = await tool.fn();

      toolResponse.push({
        functionResponse: {
          id: tool.id,
          name: tool.name,
          response: {
            output: response,
          },
        },
      });

      return toolResponse;
    } catch (error) {
      console.log("error while calling function: ", tool.name);
      throw error;
    }
  }
};
