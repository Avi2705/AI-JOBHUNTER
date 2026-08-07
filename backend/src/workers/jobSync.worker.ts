import { Worker } from "bullmq";
import crypto     from "crypto";
import { getRedisClient, isRedisAvailable } from "../config/redis.js";
import { JOB_SYNC_QUEUE }                   from "../queues/jobSync.queue.js";
import { ExternalJob }                      from "../models/externalJob.model.js";

import { fetchRemoteOKJobs }       from "../integrations/remoteok.connector.js";
import { fetchWeWorkRemotelyJobs } from "../integrations/weworkremotely.connector.js";
import { fetchAdzunaJobs }         from "../integrations/adzuna.connector.js";
import { fetchTheMuseJobs }        from "../integrations/themuse.connector.js";
import { fetchReedJobs }           from "../integrations/reed.connector.js";
import { fetchRemotiveJobs }       from "../integrations/remotive.connector.js";
import type { RawJob }             from "../integrations/remoteok.connector.js";

type ConnectorFn = () => Promise<RawJob[]>;

const connectors: Record<string, ConnectorFn> = {
  remoteok:      fetchRemoteOKJobs,
  weworkremotely: fetchWeWorkRemotelyJobs,
  adzuna:        fetchAdzunaJobs,
  themuse:       fetchTheMuseJobs,
  reed:          fetchReedJobs,
  remotive:      fetchRemotiveJobs,
};

export const startJobSyncWorker = (): Worker | null => {
  if (!isRedisAvailable()) {
    console.log("⚠️  Redis not available — worker will not start (sync runs directly)");
    return null;
  }

  const worker = new Worker(
    JOB_SYNC_QUEUE,
    async (job) => { await processJobSource(job.data.source as string); },
    { connection: getRedisClient()!, concurrency: 2 }
  );

  worker.on("completed", (job) => console.log(`✅ Job sync completed: ${job.name}`));
  worker.on("failed",    (job, err) => console.error(`❌ Job sync failed: ${job?.name}`, err.message));

  console.log("✅ Job sync worker started");
  return worker;
};

const processJobSource = async (source: string): Promise<void> => {
  const connector = connectors[source];
  if (!connector) { console.error(`Unknown source: ${source}`); return; }

  console.log(`📡 Fetching jobs from: ${source}`);
  const jobs = await connector();
  console.log(`📥 Fetched ${jobs.length} jobs from ${source}`);

  let saved = 0, updated = 0, skipped = 0;

  for (const jobData of jobs) {
    try {
      const contentHash = generateHash(jobData.title, jobData.company, jobData.location);
      const existing    = await ExternalJob.findOne({ source: jobData.source, sourceJobId: jobData.sourceJobId });

      if (existing) {
        existing.lastSyncedAt = new Date();
        existing.syncCount   += 1;
        existing.active       = true;
        await existing.save();
        updated++;
      } else {
        if (await ExternalJob.findOne({ contentHash })) { skipped++; continue; }
        await ExternalJob.create({ ...jobData, contentHash });
        saved++;
      }
    } catch (err) { console.error(`Error saving job from ${source}:`, (err as Error).message); }
  }
  console.log(`✅ ${source}: ${saved} new, ${updated} updated, ${skipped} duplicates`);
};

export const runDirectSync = async (source: string): Promise<void> => {
  console.log(`🔄 Running direct sync for: ${source}`);
  await processJobSource(source);
};

const generateHash = (title: string, company: string, location: string): string =>
  crypto.createHash("md5").update(`${title}|${company}|${location}`.toLowerCase().trim()).digest("hex");
