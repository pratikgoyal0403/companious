import { existsSync, mkdirSync } from "fs";
import path from "path";
import multipart from "@fastify/multipart";

export default function setupFileUpload() {
  //   console.log("fjdskl ", __dirname);

  const uploadPath = path.join("./upload");
  const exists = existsSync(uploadPath);
  console.log("exists", exists, uploadPath);
  if (!exists) {
    const finalPath = mkdirSync(uploadPath, { recursive: true });
    console.log(finalPath);
  }

  return multipart;
}
