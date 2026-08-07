import { Request, Response, NextFunction } from "express";
import { Job } from "../models/job.model.js";
import { ExternalJob } from "../models/externalJob.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { generateJobDescription } from "../utils/geminiAi.js";
import { generateMatchScore } from "../utils/matchScore.js";
import { User, IJobSeekerProfile, IEmployerProfile } from "../models/user.model.js";
import mongoose from "mongoose";

// Server-side HTML sanitizer — strips dangerous tags/attributes
// dompurify requires a real DOM so we use a lightweight regex approach on the server
const sanitizeHtml = (dirty: string): string =>
  dirty
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "")
    .trim();

export const ping = (_req: Request, res: Response) => {
  res.send({ msg: "API is healthy!" });
};

export const authPing = (_req: Request, res: Response) => {
  res.send("Job Auth is working");
};

export const getJobs = asyncHandler(async (req: Request, res: Response) => {
  const page  = parseInt(req.query.page  as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const skip  = (page - 1) * limit;

  const buildQuery = (isExternal = false): Record<string, unknown> => {
    const q: Record<string, unknown> = isExternal ? { active: true } : {};

    if (req.query.search) {
      q.$or = [
        { title:       { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
        { skills:      { $regex: req.query.search, $options: "i" } },
      ];
    }
    if (req.query.type)     q.type     = req.query.type;
    if (req.query.workMode) q.workMode = req.query.workMode;
    if (req.query.location) q.location = { $regex: req.query.location, $options: "i" };
    if (req.query.experience) q.experience = { $lte: Number(req.query.experience) };

    if (req.query.salaryFrom && req.query.salaryTo) {
      const from = Number(req.query.salaryFrom);
      const to   = Number(req.query.salaryTo);
      if (from > 0 || to < 10_000_000_000) {
        q.$or = [
          { "salaryRange.from": { $gte: from, $lte: to } },
          { "salaryRange.to":   { $gte: from, $lte: to } },
          { "salaryRange.from": { $lte: from }, "salaryRange.to": { $gte: to } },
        ];
      }
    }
    if (req.query.datePosted) {
      const today = new Date();
      if (req.query.datePosted === "today") {
        q.datePosted = { $gte: new Date(today.setHours(0, 0, 0, 0)) };
      } else if (req.query.datePosted === "this_week") {
        q.datePosted = { $gte: new Date(today.setDate(today.getDate() - 7)) };
      } else if (req.query.datePosted === "this_month") {
        q.datePosted = { $gte: new Date(today.setMonth(today.getMonth() - 1)) };
      }
    }
    return q;
  };

  const [internalJobs, externalJobs, internalTotal, externalTotal] = await Promise.all([
    Job.find(buildQuery(false))
      .populate({ path: "employer", select: "userProfile.companyLogo userProfile.companyName" })
      .sort({ datePosted: -1 })
      .select("-applicants -shortlistedCandidates"),
    ExternalJob.find(buildQuery(true)).sort({ datePosted: -1 }).limit(200),
    Job.countDocuments(buildQuery(false)),
    ExternalJob.countDocuments(buildQuery(true)),
  ]);

  const normalizedExternal = externalJobs.map((job) => ({
    _id:             job._id,
    title:           job.title,
    description:     job.description,
    responsibilities: job.responsibilities ?? [],
    requirements:    job.requirements  ?? [],
    skills:          job.skills        ?? [],
    experience:      job.experience    ?? 0,
    salaryRange:     job.salaryRange,
    type:            job.type,
    workMode:        job.workMode,
    location:        job.location,
    datePosted:      job.datePosted,
    active:          job.active,
    benefits:        job.benefits ?? [],
    isExternal:      true,
    source:          job.source,
    sourceUrl:       job.sourceUrl,
    employer: { userProfile: { companyName: job.company, companyLogo: job.companyLogo ?? "" } },
  }));

  const merged = [...internalJobs.map((j) => j.toObject()), ...normalizedExternal]
    .sort((a, b) => new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime());

  const totalCombined = internalTotal + externalTotal;
  const paginatedJobs = merged.slice(skip, skip + limit);

  const pagination: Record<string, unknown> = {};
  if (skip + limit < totalCombined) pagination.next = { page: page + 1, limit };
  if (skip > 0)                     pagination.prev = { page: page - 1, limit };

  return res.status(200).json(
    new ApiResponse(200, { jobs: paginatedJobs, pagination, total: totalCombined }, "Jobs fetched successfully")
  );
});

export const getJobById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  let job = await Job.findById(id)
    .populate({ path: "employer", select: "userProfile.companyLogo userProfile.companyName" })
    .select("-applicants -shortlistedCandidates");

  if (job) {
    const jobCopy = await Job.findById(id);
    const jobObj = job.toObject() as Record<string, unknown>;
    jobObj.numberOfApplicants = jobCopy?.applicants.length ?? 0;
    jobObj.description = sanitizeHtml(job.description);
    return res.status(200).json(new ApiResponse(200, jobObj, "Job fetched successfully"));
  }

  const externalJob = await ExternalJob.findById(id);
  if (externalJob) {
    const normalized = {
      _id:             externalJob._id,
      title:           externalJob.title,
      description:     externalJob.description,
      responsibilities: externalJob.responsibilities ?? [],
      requirements:    externalJob.requirements  ?? [],
      skills:          externalJob.skills        ?? [],
      experience:      externalJob.experience    ?? 0,
      salaryRange:     externalJob.salaryRange,
      type:            externalJob.type,
      workMode:        externalJob.workMode,
      location:        externalJob.location,
      datePosted:      externalJob.datePosted,
      active:          externalJob.active,
      benefits:        externalJob.benefits ?? [],
      numberOfApplicants: 0,
      isExternal:      true,
      source:          externalJob.source,
      sourceUrl:       externalJob.sourceUrl,
      employer: { userProfile: { companyName: externalJob.company, companyLogo: externalJob.companyLogo ?? "" } },
    };
    return res.status(200).json(new ApiResponse(200, normalized, "Job fetched successfully"));
  }

  return next(new ApiError(404, "Job not found"));
});

export const postJob = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  if (role !== "employer") throw new ApiError(403, "Only employers are authorized to post a job");

  const { title, description } = req.body as { title: string; description: string };
  if (!title) throw new ApiError(400, "Title is required.");
  if (!description) throw new ApiError(400, "Description is required.");

  const job = new Job({ ...req.body, employer: _id });
  await job.save();

  const company = await User.findById(_id);
  if (company) {
    const profile = company.userProfile as IEmployerProfile;
    if (!profile.jobListings) profile.jobListings = [];
    profile.jobListings.push(job._id as mongoose.Types.ObjectId);
    company.markModified("userProfile.jobListings");
    await company.save();
  }

  return res.status(200).json(new ApiResponse(200, job, "Job posted successfully"));
});

export const sendJobDescription = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  if (role !== "employer") throw new ApiError(403, "Only employers can generate job descriptions.");

  const user = await User.findById(_id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  const aiUseLimit = profile.aiUseLimit ?? 1;
  if (aiUseLimit < 1) throw new ApiError(429, "Quota exceeded. Upgrade your plan to continue.");

  const response = await generateJobDescription(req.body as Record<string, unknown>);
  if (!response) {
    const keyMissing = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith("your_");
    throw new ApiError(
      keyMissing ? 503 : 500,
      keyMissing
        ? "AI features are disabled. Add a valid GEMINI_API_KEY to your .env file. Get a free key at: https://aistudio.google.com/app/apikey"
        : "Failed to generate job description. The AI service returned an empty response."
    );
  }

  (user.userProfile as Record<string, unknown>).aiUseLimit = aiUseLimit - 1;
  user.markModified("userProfile");
  await user.save();

  return res.status(200).json(new ApiResponse(200, response, "Job description generated successfully"));
});

export const applyForJob = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  const jobId = req.params.id;
  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can apply.");

  // Validate ObjectId format before querying
  if (!mongoose.isValidObjectId(jobId)) {
    throw new ApiError(400, "Invalid job ID format");
  }

  // Check internal Job collection first, then ExternalJob
  const internalJob = await Job.findById(jobId).catch(() => null);

  if (internalJob) {
    // Internal job — add to job's applicants array
    if (internalJob.applicants.some((id) => id.toString() === (_id as mongoose.Types.ObjectId).toString()))
      throw new ApiError(400, "Job has already been applied for");

    internalJob.applicants.push(_id as mongoose.Types.ObjectId);
    internalJob.markModified("applicants");
    await internalJob.save();
  } else {
    // External job — verify it exists
    const externalJob = await ExternalJob.findById(jobId).catch(() => null);
    if (!externalJob) throw new ApiError(404, "Job not found");
  }

  // Record application in user's profile regardless of internal/external
  const user = await User.findById(_id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;

  // Check if already applied (for external jobs)
  const alreadyApplied = (profile.applications ?? []).some(
    (id) => id.toString() === jobId
  );
  if (alreadyApplied && !internalJob) {
    throw new ApiError(400, "Job has already been applied for");
  }

  if (!profile.applications) profile.applications = [];
  profile.applications.push(new mongoose.Types.ObjectId(jobId));
  user.markModified("userProfile.applications");
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Job applied successfully"));
});

export const saveJob = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  const jobId = req.params.id;
  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can save jobs.");

  const user = await User.findById(_id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  if ((profile.savedJobs ?? []).some((id) => id.toString() === jobId))
    throw new ApiError(400, "Job is already saved");

  if (!profile.savedJobs) profile.savedJobs = [];
  profile.savedJobs.push(new mongoose.Types.ObjectId(jobId));
  user.markModified("userProfile.savedJobs");
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Saved the job successfully"));
});

export const getJobLocations = asyncHandler(async (req: Request, res: Response) => {
  const query: Record<string, unknown> = {};
  if (req.query.search) query.location = { $regex: req.query.search, $options: "i" };

  let locations = await Job.distinct("location", query);
  if (!locations.length) return res.status(200).json(new ApiResponse(200, [], "No job locations found"));
  if (locations.length > 5) locations = locations.slice(0, 5);

  return res.status(200).json(new ApiResponse(200, locations, "Job locations fetched successfully"));
});

export const getCompanies = asyncHandler(async (req: Request, res: Response) => {
  // 1. Internal companies: employer users who completed onboarding
  const employerUsers = await User.find({
    role: "employer",
    "userProfile.doneOnboarding": true,
  }).select("userProfile.companyName userProfile.companyLogo userProfile.jobListings userProfile.companySize userProfile.companySocialProfiles");

  const internalCompanies = employerUsers.map((u) => {
    const profile = u.userProfile as IEmployerProfile;
    return {
      _id:         u._id,
      companyName: profile.companyName ?? "",
      companyLogo: profile.companyLogo ?? "",
      companySize: profile.companySize ?? "",
      jobCount:    (profile.jobListings ?? []).length,
      source:      "internal" as const,
      socialProfiles: profile.companySocialProfiles,
    };
  });

  // 2. External companies: distinct companies from ExternalJob collection
  const externalCompanyAgg = await ExternalJob.aggregate([
    { $match: { active: true, company: { $exists: true, $ne: "" } } },
    { $group: {
        _id:         "$company",
        companyLogo: { $first: "$companyLogo" },
        jobCount:    { $sum: 1 },
        sources:     { $addToSet: "$source" },
      },
    },
    { $sort: { jobCount: -1 } },
    { $limit: 100 },
  ]);

  const externalCompanies = externalCompanyAgg.map((c) => ({
    _id:         c._id,
    companyName: c._id as string,
    companyLogo: (c.companyLogo as string) ?? "",
    companySize: "",
    jobCount:    c.jobCount as number,
    source:      "external" as const,
    sources:     c.sources as string[],
  }));

  // 3. Merge: internal takes priority if same company name
  const internalNames = new Set(
    internalCompanies.map((c) => c.companyName.toLowerCase().trim())
  );
  const uniqueExternal = externalCompanies.filter(
    (c) => !internalNames.has(c.companyName.toLowerCase().trim())
  );

  const all = [...internalCompanies, ...uniqueExternal]
    .sort((a, b) => b.jobCount - a.jobCount);

  return res.status(200).json(new ApiResponse(200, all, "Companies fetched successfully"));
});

export const getSavedJobs = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  const savedJobs: unknown[] = [...(profile.savedJobs ?? [])];

  for (let i = 0; i < savedJobs.length; i++) {
    savedJobs[i] = await Job.findById(savedJobs[i])
      .populate({ path: "employer", select: "userProfile.companyLogo userProfile.companyName" })
      .select("salaryRange _id title location");
  }

  return res.status(200).json(new ApiResponse(200, savedJobs, "Saved jobs fetched successfully"));
});

export const removeSavedJob = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  const jobId = req.params.id;
  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can remove saved jobs.");

  const user = await User.findById(_id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  const index = (profile.savedJobs ?? []).findIndex((id) => id.toString() === jobId);
  if (index === -1) throw new ApiError(400, "Job is not saved");

  profile.savedJobs!.splice(index, 1);
  user.markModified("userProfile.savedJobs");
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Job removed from saved jobs"));
});

export const getMatchScore = asyncHandler(async (req: Request, res: Response) => {
  const { role, _id } = req.user!;
  const { jobId, isExternal } = req.body as { jobId: string; isExternal: boolean };

  if (role !== "jobSeeker") throw new ApiError(403, "Only job seekers can get a match score");
  if (!jobId) throw new ApiError(400, "jobId is required");

  const user = await User.findById(_id).select("userProfile");
  if (!user) throw new ApiError(404, "User not found");

  let jobData: Record<string, unknown> | null = null;

  if (isExternal) {
    const extJob = await ExternalJob.findById(jobId);
    if (extJob) {
      jobData = { ...extJob.toObject(), employer: { userProfile: { companyName: extJob.company } } };
    }
  } else {
    const intJob = await Job.findById(jobId)
      .populate({ path: "employer", select: "userProfile.companyName" })
      .lean();
    jobData = intJob as unknown as Record<string, unknown>;
  }

  if (!jobData) throw new ApiError(404, "Job not found");

  const result = await generateMatchScore(
    user.userProfile as Parameters<typeof generateMatchScore>[0],
    jobData as Parameters<typeof generateMatchScore>[1]
  );
  if (!result) throw new ApiError(500, "Failed to generate match score.");

  return res.status(200).json(new ApiResponse(200, result, "Match score generated successfully"));
});
