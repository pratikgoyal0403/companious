import { countTokens } from "../ai/gemini.js";

const tokenThreshold = 1000;

export const splitText = async (textChunks: string[]) => {
  //  recieve chunks of texts

  const allChunks: string[] = [];

  await chunk(textChunks, allChunks);

  return allChunks;

  // first chunk

  // check current chunk token count
  //  if it exceeds further chunk it
  // if not then concat the chunk to a variable
  // and on to next chunk again check token

  // subsequent chunk
  // we will have 150 characters of text from previous chunk and do the same thing
};

const chunk = async (chunks: string[], allChunks: string[] = []) => {
  let currentChunk = "";
  for (let chunk of chunks) {
    // check number of tokens for each chunk
    const tokens = (await countTokens(currentChunk + chunk))!;
    console.log({ tokens });
    if (tokens <= tokenThreshold) {
      // it means tokens are under threshold it means we can add more chunks to current string
      currentChunk += chunk;
    } else {
      // it means we are out of boundary and we have to push current chunks to array and start over
      allChunks.push(currentChunk);
      currentChunk = currentChunk.slice(
        currentChunk.length - 150,
        currentChunk.length,
      );
      currentChunk += chunk;
    }
  }
};
