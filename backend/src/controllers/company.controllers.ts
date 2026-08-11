import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import mongoose from "mongoose";

export const getAllJobListings = asyncHandler(async (req: Request, res: Response) => {
  const { _id, role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const jobListings = await Job.find({ employer: _id });
  return res.status(200).json(new ApiResponse(200, jobListings ?? [], "Job listings fetched successfully"));
});

export const getActiveJobListings = asyncHandler(async (req: Request, res: Response) => {
  const { _id, role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const jobListings = await Job.find({ employer: _id, active: true });
  return res.status(200).json(new ApiResponse(200, jobListings ?? [], "Active job listings fetched"));
});

export const getNonActiveJobListings = asyncHandler(async (req: Request, res: Response) => {
  const { _id, role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const jobListings = await Job.find({ employer: _id, active: false });
  return res.status(200).json(new ApiResponse(200, jobListings ?? [], "Inactive job listings fetched"));
});

export const getAllApplications = asyncHandler(async (req: Request, res: Response) => {
  const { _id, role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const { jobId } = req.query as { jobId?: string };

  const matchStage: Record<string, unknown> = {
    employer: new mongoose.Types.ObjectId(_id as unknown as string),
  };
  if (jobId) matchStage._id = new mongoose.Types.ObjectId(jobId);

  const applicants = await Job.aggregate([
    { $match: matchStage },
    { $match: { "applicants.0": { $exists: true } } },
    { $unwind: "$applicants" },
    { $project: { _id: 1, applicant: "$applicants", job: "$_id" } },
  ]);

  const final: Array<{ applicantProfile: unknown; jobDetails: unknown }> = [];

  for (const application of applicants) {
    const [applicantProfile, jobDetails] = await Promise.all([
      User.findById(application.applicant)
        .select("_id userProfile.profilePicture userProfile.address userProfile.bio userProfile.location userProfile.yearsOfExperience userProfile.socialProfiles userProfile.workExperience userProfile.education userProfile.skills userProfile.name userProfile.resume")
        .exec(),
      Job.findById(application.job).select("_id title").exec(),
    ]);
    if (applicantProfile && jobDetails) final.push({ applicantProfile, jobDetails });
  }

  return res.status(200).json(
    new ApiResponse(200, final, final.length ? "Applications fetched" : "No applications found")
  );
});

export const getShortListedCandidates = asyncHandler(async (req: Request, res: Response) => {
  const { _id, role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const shortlisted = await Job.aggregate([
    { $match: { employer: new mongoose.Types.ObjectId(_id as unknown as string) } },
    { $match: { "shortlistedCandidates.0": { $exists: true } } },
    { $unwind: "$shortlistedCandidates" },
    { $project: { _id: 1, applicant: "$shortlistedCandidates", job: "$_id" } },
  ]);

  const final: Array<{ applicantProfile: unknown; jobDetails: unknown }> = [];

  for (const item of shortlisted) {
    const [applicantProfile, jobDetails] = await Promise.all([
      User.findById(item.applicant)
        .select("_id userProfile.profilePicture userProfile.address userProfile.bio userProfile.location userProfile.yearsOfExperience userProfile.socialProfiles userProfile.workExperience userProfile.education userProfile.skills userProfile.name userProfile.resume")
        .exec(),
      Job.findById(item.job).select("_id title").exec(),
    ]);
    if (applicantProfile && jobDetails) final.push({ applicantProfile, jobDetails });
  }

  return res.status(200).json(
    new ApiResponse(200, final, final.length ? "Shortlisted candidates fetched" : "No shortlisted candidates")
  );
});

export const removeFromApplications = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const { jobId, applicantId } = req.body as { jobId: string; applicantId: string };
  await Job.findByIdAndUpdate(jobId, { $pull: { applicants: applicantId } }, { new: true });

  return res.status(200).json(new ApiResponse(200, {}, "Applicant removed from applications"));
});

export const shortlistCandidate = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const { jobId, applicantId } = req.body as { jobId: string; applicantId: string };
  const job = await Job.findByIdAndUpdate(
    jobId,
    { $addToSet: { shortlistedCandidates: applicantId }, $pull: { applicants: applicantId } },
    { new: true }
  );

  return res.status(200).json(new ApiResponse(200, job, "Applicant shortlisted successfully"));
});

export const removeFromShortlist = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.user!;
  if (role !== "employer") throw new ApiError(401, "Unauthorized: employers only");

  const { jobId, applicantId } = req.body as { jobId: string; applicantId: string };
  await Job.findByIdAndUpdate(jobId, { $pull: { shortlistedCandidates: applicantId } }, { new: true });

  return res.status(200).json(new ApiResponse(200, {}, "Applicant removed from shortlist"));
});
