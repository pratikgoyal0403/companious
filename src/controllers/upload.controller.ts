import { Queue } from "bullmq";
import type { FastifyReply, FastifyRequest } from "fastify";
import { createWriteStream } from "node:fs";
import path, { extname } from "node:path";
import { SystemQueues } from "../types/enums.js";

export const handleFileUploads = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const file = await request.file();
  const fileBuffer = await file?.toBuffer();
  const extensionName = extname(file?.filename!);
  const originalFileName = file?.filename.split(extensionName).shift();
  const filename = `${originalFileName}-${Date.now()}${extensionName}`;

  const filePath = path.join(import.meta.dirname, "../../upload", filename);
  const writeStream = createWriteStream(filePath, "binary");

  writeStream.write(fileBuffer, (err) => {
    if (err) {
      console.log("write stream failed: ", err);
    }
  });

  console.log((request.user as any).id);

  const queue = new Queue(SystemQueues.FILE_PROCESS);

  await queue.add("process_file", {
    filePath,
    fileType: file?.mimetype,
    userId: (request.user as any).id ? String((request.user as any).id) : "",
  });

  reply.send("done");
};
