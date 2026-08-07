import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User, IJobSeekerProfile } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { ExternalJob } from "../models/externalJob.model.js";
import { scoreResumeGeneral, scoreResumeForJob } from "../utils/atsScore.js";
import { analyzeProfileGap } from "../utils/profileGap.js";
import { logger } from "../utils/logger.js";

// ── POST /api/v1/users/resume/score ──────────────────────────────────────────
// Body: { resumeUrl?: string, jobId?: string, isExternal?: boolean }
export const scoreResume = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can score resumes");

  const user = await User.findById(_id).select("userProfile");
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;

  // Rate limit check — reuse aiUseLimit field
  // Default is 10; if depleted show a clear message
  const aiUseLimit = profile.aiUseLimit ?? 10;
  if (aiUseLimit < 1) {
    throw new ApiError(429, "You've used all your AI credits for now. Complete your profile to unlock more, or wait for the daily reset.");
  }

  const { jobId, isExternal } = req.body as {
    resumeUrl?: string;
    jobId?: string;
    isExternal?: boolean;
  };

  let result;

  if (jobId) {
    // Job-specific score
    let jobData = null;
    if (isExternal) {
      const extJob = await ExternalJob.findById(jobId);
      if (extJob) jobData = extJob.toObject();
    } else {
      const intJob = await Job.findById(jobId);
      if (intJob) jobData = intJob.toObject();
    }
    if (!jobData) throw new ApiError(404, "Job not found");

    result = await scoreResumeForJob(profile as Parameters<typeof scoreResumeForJob>[0], jobData);
  } else {
    // General ATS score
    result = await scoreResumeGeneral(profile as Parameters<typeof scoreResumeGeneral>[0]);
  }

  if (!result) throw new ApiError(500, "Failed to generate ATS score. Please try again.");

  // Deduct one AI credit
  (user.userProfile as Record<string, unknown>).aiUseLimit = aiUseLimit - 1;
  user.markModified("userProfile");
  await user.save();

  logger.info(`ATS score generated`, {
    userId: String(_id),
    jobSpecific: !!jobId,
    score: result.overallScore,
  });

  return res.status(200).json(
    new ApiResponse(200, result, "Resume scored successfully")
  );
});

// ── POST /api/v1/users/profile/gap-analysis ───────────────────────────────────
export const profileGapAnalysis = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can run gap analysis");

  const user = await User.findById(_id).select("userProfile");
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;

  // Rate limit check
  const aiUseLimit = profile.aiUseLimit ?? 10;
  if (aiUseLimit < 1) {
    throw new ApiError(429, "You've used all your AI credits for now. Complete your profile to unlock more, or wait for the daily reset.");
  }

  const result = await analyzeProfileGap(
    profile as Parameters<typeof analyzeProfileGap>[0]
  );

  if (!result) throw new ApiError(500, "Failed to generate gap analysis. Please try again.");

  // Deduct one AI credit
  (user.userProfile as Record<string, unknown>).aiUseLimit = aiUseLimit - 1;
  user.markModified("userProfile");
  await user.save();

  logger.info(`Profile gap analysis generated`, { userId: String(_id) });

  return res.status(200).json(
    new ApiResponse(200, result, "Profile gap analysis completed")
  );
});
