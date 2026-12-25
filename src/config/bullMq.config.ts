import { Worker } from "bullmq";
import processFile from "../workers/fileProcessing.worker.js";
import { SystemQueues } from "../types/enums.js";
import { fastifyRedis, type FastifyRedis } from "@fastify/redis";

export default function registerBullMqWorkers(redisInstance: FastifyRedis) {
  const fileProcessingWorker = new Worker(
    SystemQueues.FILE_PROCESS,
    processFile,
    { connection: fastifyRedis },
  );

  //   fileProcessingWorker.run();
}
