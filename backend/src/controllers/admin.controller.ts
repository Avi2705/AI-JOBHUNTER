import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { ExternalJob } from "../models/externalJob.model.js";

// ── GET /admin/stats — admin-only detailed stats ──────────────────────────────
// ── GET /public/stats — public summary for homepage ───────────────────────────
export const getPublicStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalJobSeekers, totalEmployers, totalInternalJobs, totalExternalJobs, uniqueExternalCompanies] = await Promise.all([
    User.countDocuments({ role: "jobSeeker" }),
    User.countDocuments({ role: "employer" }),
    Job.countDocuments(),
    ExternalJob.countDocuments({ active: true }),
    // Count distinct company names in external jobs
    ExternalJob.distinct("company", { active: true, company: { $exists: true, $ne: "" } })
      .then((arr) => arr.length),
  ]);

  // Total unique companies = registered employers + unique external companies
  // (dedup by name not done here — keep it simple for the stats page)
  const totalCompanies = totalEmployers + uniqueExternalCompanies;

  // Total applications = sum of all applicants arrays across all jobs
  const applicationsAgg = await Job.aggregate([
    { $project: { count: { $size: "$applicants" } } },
    { $group: { _id: null, total: { $sum: "$count" } } },
  ]);
  const totalApplications = applicationsAgg[0]?.total ?? 0;

  return res.status(200).json(
    new ApiResponse(200, {
      totalJobSeekers,
      totalEmployers,
      totalJobs: totalInternalJobs,
      totalExternalJobs,
      totalAllJobs: totalInternalJobs + totalExternalJobs,
      totalCompanies,
      totalApplications,
    }, "Stats fetched successfully")
  );
});

export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.query as { role?: string };
  const query: Record<string, unknown> =
    role && ["jobSeeker", "employer"].includes(role)
      ? { role }
      : { role: { $in: ["jobSeeker", "employer"] } };

  const users = await User.find(query).select("-password -refreshToken");
  return res.status(200).json(new ApiResponse(200, users, "Users fetched successfully"));
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");
  if (user.role === "admin") throw new ApiError(403, "Cannot delete admin user");
  if (user.role === "employer") await Job.deleteMany({ employer: id });
  await User.findByIdAndDelete(id);
  return res.status(200).json(new ApiResponse(200, {}, "User deleted successfully"));
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name } = req.body as { email: string; password: string; name: string };
  if (!email || !password || !name) throw new ApiError(400, "email, password and name are required");

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, "A user with this email already exists");

  const username = `${email.split("@")[0]}_${Date.now()}`;
  const user = await User.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    role: "jobSeeker",
    userProfile: { name },
  });

  const created = await User.findById(user._id).select("-password -refreshToken");
  return res.status(201).json(new ApiResponse(201, created, "Job seeker created successfully"));
});

export const createCompany = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, companyName, companySize } = req.body as {
    email: string; password: string; companyName: string; companySize?: string;
  };
  if (!email || !password || !companyName)
    throw new ApiError(400, "email, password and companyName are required");

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, "A company with this email already exists");

  const username = `${email.split("@")[0]}_${Date.now()}`;
  const user = await User.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    role: "employer",
    userProfile: { companyName, companySize: companySize ?? "", doneOnboarding: true },
  });

  const created = await User.findById(user._id).select("-password -refreshToken");
  return res.status(201).json(new ApiResponse(201, created, "Company created successfully"));
});

// ── GET /admin/jobs — returns both internal and external jobs ─────────────────
export const getAllJobs = asyncHandler(async (req: Request, res: Response) => {
  const [internalJobs, externalJobs] = await Promise.all([
    Job.find()
      .populate({ path: "employer", select: "userProfile.companyName userProfile.companyLogo" })
      .select("-applicants -shortlistedCandidates")
      .sort({ createdAt: -1 })
      .lean(),
    ExternalJob.find({ active: true })
      .select("title company companyLogo location type workMode source sourceUrl datePosted active")
      .sort({ datePosted: -1 })
      .limit(500)
      .lean(),
  ]);

  // Normalize external jobs to have the same shape as internal
  const normalizedExternal = externalJobs.map((j) => ({
    _id:        j._id,
    title:      j.title,
    location:   j.location,
    type:       j.type,
    workMode:   j.workMode,
    active:     j.active,
    datePosted: j.datePosted,
    isExternal: true,
    source:     j.source,
    sourceUrl:  j.sourceUrl,
    employer: {
      userProfile: {
        companyName: j.company,
        companyLogo: j.companyLogo ?? "",
      },
    },
  }));

  return res.status(200).json(
    new ApiResponse(200, {
      internal: internalJobs,
      external: normalizedExternal,
      totalInternal: internalJobs.length,
      totalExternal: normalizedExternal.length,
    }, "All jobs fetched successfully")
  );
});

export const deleteJob = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const job = await Job.findById(id);
  if (!job) throw new ApiError(404, "Job not found");
  await User.findByIdAndUpdate(job.employer, { $pull: { "userProfile.jobListings": id } });
  await Job.findByIdAndDelete(id);
  return res.status(200).json(new ApiResponse(200, {}, "Job deleted successfully"));
});

// ── GET /admin/stats — includes external job count ───────────────────────────
export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const [totalJobSeekers, totalEmployers, totalInternalJobs, totalExternalJobs] = await Promise.all([
    User.countDocuments({ role: "jobSeeker" }),
    User.countDocuments({ role: "employer" }),
    Job.countDocuments(),
    ExternalJob.countDocuments({ active: true }),
  ]);
  return res.status(200).json(
    new ApiResponse(200, {
      totalJobSeekers,
      totalEmployers,
      totalJobs: totalInternalJobs,
      totalExternalJobs,
      totalAllJobs: totalInternalJobs + totalExternalJobs,
    }, "Stats fetched successfully")
  );
});

// ── POST /admin/reset-ai-limits — restore aiUseLimit for all users ────────────
export const resetAiLimits = asyncHandler(async (req: Request, res: Response) => {
  const limit = 10;
  const result = await User.updateMany(
    { role: { $in: ["jobSeeker", "employer"] } },
    { $set: { "userProfile.aiUseLimit": limit } }
  );
  return res.status(200).json(
    new ApiResponse(200, { updated: result.modifiedCount }, `AI limits reset to ${limit} for all users`)
  );
});
