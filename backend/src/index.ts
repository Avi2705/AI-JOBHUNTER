import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import { connectDB } from "./db/db.js";
import { app } from "./app.js";
import { seedAdmin } from "./utils/seedAdmin.js";
import { getRedisClient } from "./config/redis.js";
import { startJobSyncWorker } from "./workers/jobSync.worker.js";
import { startJobSyncScheduler } from "./cron/jobSync.cron.js";
import fs from "fs";
import path from "path";

// ── Ensure upload directories exist at startup ────────────────────────────────
const uploadDirs = [
  path.resolve(process.cwd(), "../uploads/profile-pictures"),
  path.resolve(process.cwd(), "../uploads/resumes"),
  path.resolve(process.cwd(), "uploads/profile-pictures"),
  path.resolve(process.cwd(), "uploads/resumes"),
];
for (const dir of uploadDirs) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}


const PORT = parseInt(process.env.PORT ?? "8000", 10);

connectDB()
  .then(async () => {
    // Seed default admin account
    await seedAdmin();

    // Boot Redis (non-blocking — app starts even if Redis is down)
    const redis = getRedisClient();
    if (redis) {
      try {
        await redis.connect();
      } catch {
        // Redis unavailable — sync will run in direct mode
      }
    }

    // Start BullMQ worker
    startJobSyncWorker();

    // Start cron scheduler (8am + 8pm IST)
    startJobSyncScheduler();

    app.listen(PORT, () => {
      console.log(`Server running at port : ${PORT}`);
    });
  })
  .catch((error: Error) => {
    console.log(`DB Connection failed: ${error.message}`);
  });
