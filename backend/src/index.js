import dotenv from "dotenv";
import { connectDB } from "./db/db.js";
import { app } from "./app.js";
import { seedAdmin } from "./utils/seedAdmin.js";
import { getRedisClient } from "./config/redis.js";
import { startJobSyncWorker } from "./workers/jobSync.worker.js";
import { startJobSyncScheduler } from "./cron/jobSync.cron.js";

dotenv.config({ path: "./.env" });

const PORT = process.env.PORT || 3000;

connectDB()
  .then(async () => {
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

    // Start cron scheduler
    startJobSyncScheduler();

    app.listen(PORT, () => {
      console.log(`Server running at port : ${PORT}`);
    });
  })
  .catch((error) => {
    console.log(`DB Connection failed: ${error}`);
  });