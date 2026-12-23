import type OpenAI from "openai";

const SYSTEM_PROMPT = `You are assistant who will provide a very short summary from minimum 2 words to maximum 6-7 words summary of the chat.
    this summary or single line which you will provide will be title of user's conversation

    for ex. user says - "hey"
    you return - "greetings exchange"

    RULES:
    In chat do not use puntuations like: "_", "-", "()", "&" etc

    It should be human readable and should not feel like machine generated
    
`;

export async function generateConversationTitle(
  openai: OpenAI,
  message: string,
) {
  try {
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ] as any;
    const response = await openai.chat.completions.create({
      model: "qwen2.5:3b",
      messages: messages,
    });

    const responseMessage = response.choices[0]?.message;
    console.log("response Message,", responseMessage);
    return responseMessage?.content?.replaceAll("_", " ") || "";
  } catch (error) {
    throw error;
  }
}
