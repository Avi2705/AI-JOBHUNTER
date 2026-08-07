/**
 * One-time sync runner
 * Usage: npx tsx src/utils/runSyncNow.ts [source1 source2 ...]
 */
import "dotenv/config";
import { connectDB }    from "../db/db.js";
import { runDirectSync } from "../workers/jobSync.worker.js";

const args    = process.argv.slice(2);
const sources = args.length > 0
  ? args
  : ["remoteok","weworkremotely","themuse","adzuna","reed","remotive"];

console.log("🚀 Starting sync for:", sources.join(", "), "\n");

connectDB().then(async () => {
  for (const source of sources) {
    console.log(`\n📡 Syncing: ${source}`);
    try { await runDirectSync(source); }
    catch (err) { console.error(`❌ Failed: ${source} —`, (err as Error).message); }
  }
  console.log("\n✅ Sync complete!");
  process.exit(0);
}).catch((err: Error) => {
  console.error("DB connection failed:", err.message);
  process.exit(1);
});
