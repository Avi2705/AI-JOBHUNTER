import { Queue } from "bullmq";
import { getRedisClient, isRedisAvailable } from "../config/redis.js";

export const JOB_SYNC_QUEUE = "job-sync";

let jobSyncQueue: Queue | null = null;

export const getJobSyncQueue = (): Queue | null => {
  if (!isRedisAvailable()) return null;
  if (!jobSyncQueue) {
    jobSyncQueue = new Queue(JOB_SYNC_QUEUE, {
      connection: getRedisClient()!,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: 50,
        removeOnFail:     100,
      },
    });
    console.log("✅ BullMQ job sync queue ready");
  }
  return jobSyncQueue;
};

export const enqueueAllSources = async (): Promise<void> => {
  const queue   = getJobSyncQueue();
  const sources = ["remoteok","weworkremotely","adzuna","themuse","reed","remotive"];

  if (!queue) {
    console.log("⚠️  Redis not available, running sync directly...");
    const { runDirectSync } = await import("../workers/jobSync.worker.js");
    for (const source of sources) await runDirectSync(source);
    return;
  }

  for (const source of sources) {
    await queue.add(`sync-${source}`, { source }, { jobId: `sync-${source}-${Date.now()}` });
    console.log(`📥 Enqueued sync job for: ${source}`);
  }
};
