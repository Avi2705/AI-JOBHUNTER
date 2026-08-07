import { Request, Response } from "express";
import { asyncHandler }    from "../utils/asyncHandler.js";
import { ApiResponse }     from "../utils/ApiResponse.js";
import { ApiError }        from "../utils/ApiError.js";
import { ExternalJob }     from "../models/externalJob.model.js";
import { runDirectSync }   from "../workers/jobSync.worker.js";
import { logger }          from "../utils/logger.js";

const SOURCES = ["remoteok", "weworkremotely", "adzuna", "themuse", "reed", "remotive"];

// ── POST /api/v1/admin/sync/trigger ──────────────────────────────────────────
// Runs sync for all sources sequentially (no Redis needed).
// Returns a summary of what was saved/updated/skipped per source.
// Note: this can take 30-90 seconds depending on external API speed.
export const triggerSync = asyncHandler(async (_req: Request, res: Response) => {
  logger.info("Manual sync triggered by admin");

  const results: Record<string, string> = {};
  const errors:  Record<string, string> = {};

  for (const source of SOURCES) {
    try {
      await runDirectSync(source);
      results[source] = "ok";
      logger.info(`Sync completed for source: ${source}`);
    } catch (err) {
      const msg = (err as Error).message;
      errors[source] = msg;
      logger.error(`Sync failed for source: ${source}`, { error: msg });
    }
  }

  // Re-fetch stats after sync so the response includes fresh counts
  const [total, bySource, recentlySynced] = await Promise.all([
    ExternalJob.countDocuments({ active: true }),
    ExternalJob.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
    ]),
    ExternalJob.countDocuments({
      lastSyncedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, {
      results,
      errors,
      stats: { total, bySource, recentlySynced },
    }, Object.keys(errors).length === 0
      ? "All sources synced successfully"
      : `Sync completed with ${Object.keys(errors).length} error(s)`
    )
  );
});

// ── GET /api/v1/admin/sync/stats ─────────────────────────────────────────────
export const getSyncStats = asyncHandler(async (_req: Request, res: Response) => {
  const [total, bySource, recentlySynced] = await Promise.all([
    ExternalJob.countDocuments({ active: true }),
    ExternalJob.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
    ]),
    ExternalJob.countDocuments({
      lastSyncedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { total, bySource, recentlySynced }, "Sync stats fetched")
  );
});
