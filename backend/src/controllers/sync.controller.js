import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { ExternalJob } from "../models/externalJob.model.js";
import { triggerManualSync } from "../cron/jobSync.cron.js";

// POST /api/v1/admin/sync/trigger  — admin manually triggers a sync
const triggerSync = asyncHandler(async (req, res) => {
  // Fire and forget — don't await so response is immediate
  triggerManualSync().catch((err) =>
    console.error("Manual sync error:", err.message)
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Job sync triggered successfully"));
});

// GET /api/v1/admin/sync/stats  — sync stats for admin dashboard
const getSyncStats = asyncHandler(async (req, res) => {
  const [total, bySource, recentlySynced] = await Promise.all([
    ExternalJob.countDocuments({ active: true }),
    ExternalJob.aggregate([
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ExternalJob.countDocuments({
      lastSyncedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { total, bySource, recentlySynced },
      "Sync stats fetched"
    )
  );
});

export { triggerSync, getSyncStats };
