import { tavily, type TavilyClient } from "@tavily/core";

import { Type } from "@google/genai";
import AppError from "../Error/appError.js";

let tavilyClient: TavilyClient | undefined;

const getTavilyClient = () => {
  if (!tavilyClient) {
    if (!process.env.TAVILY_API_KEY) {
      console.log("env variable not found");
      return;
    }
    tavilyClient = tavily({ apiKey: process.env.TAVILY_API_KEY! });
  }
  return tavilyClient;
};

export const searchToolDefination = {
  name: "searchweb",
  description: "search the web for the query passed and return top 4 results",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "query string which needs to be searched on web",
      },
    },
    required: ["query"],
  },
};

export const searchWeb = async ({ query }: Record<string, unknown>) => {
  const client = getTavilyClient();
  if (!query || typeof query !== "string") {
    return [];
  }
  const response = await client!.search(query, {
    maxResults: 4,
    includeAnswer: true,
    searchDepth: "basic",
  });

  return JSON.stringify(
    response?.results?.map((result) => ({
      title: result.title,
      url: result.url,
      content: result.content,
    })),
  );
};
