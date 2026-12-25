import type { Job } from "bullmq";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { extractText, getDocumentProxy } from "unpdf";
import { splitText } from "../utils/textSplitter.js";

export default async function processFile(job: Job) {
  console.log("JOB reached worker ");
  const data = job.data;
  await parseFile(data.filePath);
  throw new Error("still process");
}

async function parseFile(path: string) {
  try {
    console.log("path  ", path);
    const file = await readFile(path);
    const documentProxy = await getDocumentProxy(new Uint8Array(file));

    console.log("doc proxy ", documentProxy.numPages);

    const { text } = await extractText(documentProxy);

    let splittedText = text.join().split("\n\n");
    if (splittedText.length === 1) {
      splittedText = splittedText[0]!.split("\n");
    }

    const textChunks = await splitText(splittedText);
    // console.log({
    //   lenght: splittedText.length,
    //   line1: splittedText[0]?.length,
    //   line34: splittedText[34]?.length,
    // });
  } catch (error) {
    console.log(error);
    throw error;
  }
}
