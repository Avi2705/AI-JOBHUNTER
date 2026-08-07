import cron from "node-cron";
import { enqueueAllSources } from "../queues/jobSync.queue.js";

let isRunning = false;

const runSync = async (trigger = "scheduled"): Promise<void> => {
  if (isRunning) { console.log(`⚠️  Job sync already running — skipping ${trigger}`); return; }
  isRunning = true;
  console.log(`\n🕐 [${new Date().toISOString()}] Job sync triggered (${trigger})`);
  try {
    await enqueueAllSources();
    console.log("✅ Job sync enqueued/completed successfully");
  } catch (err) {
    console.error("❌ Job sync error:", (err as Error).message);
  } finally {
    isRunning = false;
  }
};

export const startJobSyncScheduler = (): void => {
  cron.schedule("0 8 * * *",  () => runSync("8:00 AM"),  { scheduled: true, timezone: "Asia/Kolkata" });
  cron.schedule("0 20 * * *", () => runSync("8:00 PM"),  { scheduled: true, timezone: "Asia/Kolkata" });
  console.log("✅ Job sync scheduler started — runs at 8:00 AM and 8:00 PM IST");
};

export const triggerManualSync = (): Promise<void> => runSync("manual");
