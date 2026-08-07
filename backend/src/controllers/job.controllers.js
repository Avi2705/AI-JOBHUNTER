import { Job } from "../models/job.model.js";
import { ExternalJob } from "../models/externalJob.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { generateJobDescription } from "../utils/openAi.service.js";
import { generateMatchScore } from "../utils/matchScore.js";
import { User } from "../models/user.model.js";
import { JSDOM } from "jsdom";
import createDOMPurify from "dompurify";

const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window);

// Testing endpoints
const ping = (req, res) => {
  res.send({ msg: "API is healthy!" });
};
const authPing = (req, res) => {
  res.send("Job Auth is working");
};

const getJobs = asyncHandler(async (req, res) => {
  // ── pagination ────────────────────────────────────────────────
  const page  = parseInt(req.query.page,  10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip  = (page - 1) * limit;

  // ── build shared filter for both collections ──────────────────
  const buildQuery = (isExternal = false) => {
    const q = isExternal ? { active: true } : {};

    if (req.query.search) {
      q.$or = [
        { title:       { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
        { skills:      { $regex: req.query.search, $options: "i" } },
      ];
    }
    if (req.query.type)     q.type     = req.query.type;
    if (req.query.workMode) q.workMode = req.query.workMode;
    if (req.query.location) {
      q.location = { $regex: req.query.location, $options: "i" };
    }
    if (req.query.experience) {
      q.experience = { $lte: Number(req.query.experience) };
    }
    if (req.query.salaryFrom && req.query.salaryTo) {
      const from = Number(req.query.salaryFrom);
      const to   = Number(req.query.salaryTo);
      // only apply filter if it's a real range (not default 0 → max)
      if (from > 0 || to < 10000000000) {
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

  // ── fetch both collections in parallel ───────────────────────
  const internalQuery = buildQuery(false);
  const externalQuery = buildQuery(true);

  const [internalJobs, externalJobs, internalTotal, externalTotal] =
    await Promise.all([
      Job.find(internalQuery)
        .populate({
          path: "employer",
          select: "userProfile.companyLogo userProfile.companyName",
        })
        .sort({ datePosted: -1 })
        .select("-applicants -shortlistedCandidates"),
      ExternalJob.find(externalQuery)
        .sort({ datePosted: -1 })
        .limit(200), // cap external to avoid huge payloads
      Job.countDocuments(internalQuery),
      ExternalJob.countDocuments(externalQuery),
    ]);

  // ── normalize external jobs to match internal shape ──────────
  const normalizedExternal = externalJobs.map((job) => ({
    _id:               job._id,
    title:             job.title,
    description:       job.description,
    responsibilities:  job.responsibilities || [],
    requirements:      job.requirements     || [],
    skills:            job.skills           || [],
    experience:        job.experience       || 0,
    salaryRange:       job.salaryRange,
    type:              job.type,
    workMode:          job.workMode,
    location:          job.location,
    datePosted:        job.datePosted,
    active:            job.active,
    benefits:          job.benefits         || [],
    // external-specific fields
    isExternal:        true,
    source:            job.source,
    sourceUrl:         job.sourceUrl,
    employer: {
      userProfile: {
        companyName: job.company,
        companyLogo: job.companyLogo || "",
      },
    },
  }));

  // ── merge, sort by date, paginate ────────────────────────────
  const merged = [...internalJobs.map((j) => j.toObject()), ...normalizedExternal]
    .sort((a, b) => new Date(b.datePosted) - new Date(a.datePosted));

  const totalCombined = internalTotal + externalTotal;
  const paginatedJobs = merged.slice(skip, skip + limit);

  const pagination = {};
  if (skip + limit < totalCombined) pagination.next = { page: page + 1, limit };
  if (skip > 0)                     pagination.prev = { page: page - 1, limit };

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { jobs: paginatedJobs, pagination, total: totalCombined },
        "Jobs fetched successfully"
      )
    );
});

const getJobById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Try internal job first
  let job = await Job.findById(id)
    .populate({
      path: "employer",
      select: "userProfile.companyLogo userProfile.companyName",
    })
    .select("-applicants -shortlistedCandidates");

  if (job) {
    let jobCopy = await Job.findById(id);
    job = job.toObject();
    job.numberOfApplicants = jobCopy.applicants.length;
    job.description = DOMPurify.sanitize(job.description);
    return res
      .status(200)
      .json(new ApiResponse(200, job, "Job fetched successfully"));
  }

  // Try external job
  const externalJob = await ExternalJob.findById(id);
  if (externalJob) {
    const normalized = {
      _id:              externalJob._id,
      title:            externalJob.title,
      description:      externalJob.description,
      responsibilities: externalJob.responsibilities || [],
      requirements:     externalJob.requirements     || [],
      skills:           externalJob.skills           || [],
      experience:       externalJob.experience       || 0,
      salaryRange:      externalJob.salaryRange,
      type:             externalJob.type,
      workMode:         externalJob.workMode,
      location:         externalJob.location,
      datePosted:       externalJob.datePosted,
      active:           externalJob.active,
      benefits:         externalJob.benefits         || [],
      numberOfApplicants: 0,
      isExternal:       true,
      source:           externalJob.source,
      sourceUrl:        externalJob.sourceUrl,
      employer: {
        userProfile: {
          companyName: externalJob.company,
          companyLogo: externalJob.companyLogo || "",
        },
      },
    };
    return res
      .status(200)
      .json(new ApiResponse(200, normalized, "Job fetched successfully"));
  }

  return next(new ApiError(404, "Job not found"));
});

const postJob = asyncHandler(async (req, res, next) => {
  console.log(JSON.stringify(req.body, null, 2));

  const { role, _id } = req.user;
  if (role !== "employer") {
    throw new ApiError(403, "Only employers are authorized to post a job");
  }

  const { title, description } = req.body;

  if (!title) {
    throw new ApiError(400, "Title input is required.");
  }

  if (!description) {
    throw new ApiError(400, "Description input is required.");
  }

  const job = new Job({ ...req.body, employer: _id });
  await job.save();

  const company = await User.findById(_id);
  company.userProfile.jobListings.push(job._id);
  company.markModified("userProfile.jobListings");
  await company.save();

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Job posted successfully"));
});

const sendJobDescription = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;
  const jobDetails = req.body;

  if (role !== "employer") {
    throw new ApiError(
      403,
      "Unauthorized action. Only users with an 'employer' role are permitted to generate job descriptions."
    );
  }

  const user = await User.findById(_id);
  const aiUseLimit = user.userProfile?.aiUseLimit ?? 1;
  if (aiUseLimit < 1) {
    throw new ApiError(
      429,
      "Quota exceeded. The user has reached the limit for free job description generations. An upgrade to the plan is required to continue using this feature."
    );
  }

  const response = await generateJobDescription(jobDetails);

  if (!response) {
    throw new ApiError(500, "Failed to generate job description. Please try again.");
  }

  user.userProfile.aiUseLimit -= 1;
  user.markModified("userProfile");
  await user.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, response, "Job description generated successfully")
    );
});

const applyForJob = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;
  const jobId = req.params.id;
  if (role !== "jobSeeker") {
    throw new ApiError(
      403,
      "Only applicants are authorized to apply for a job"
    );
  }

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, "Job not found in the database");
  }
  if (job.applicants.includes(_id)) {
    throw new ApiError(400, "Job has already been applied for");
  }
  job.applicants.push(_id);
  job.markModified("applicants");
  await job.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Job applied successfully"));
});

const saveJob = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;
  const jobId = req.params.id;
  if (role !== "jobSeeker") {
    throw new ApiError(403, "Only job seekers are authorized to save a job");
  }

  const user = await User.findById(_id);
  if (
    user.userProfile.savedJobs.some(
      (job) => job.toString() === jobId.toString()
    )
  ) {
    throw new ApiError(400, "Job is already saved");
  }

  user.userProfile.savedJobs.push(jobId);
  user.markModified("userProfile.savedJobs");
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Saved the job successfully"));
});

const getJobLocations = asyncHandler(async (req, res) => {
  let query = {};

  if (req.query.search) {
    query.location = { $regex: req.query.search, $options: "i" };
  }

  let locations = await Job.distinct("location", query);

  if (!locations.length) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No job locations found"));
  }

  if (locations.length > 5) {
    locations = locations.slice(0, 5);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, locations, "Job locations fetched successfully")
    );
});

const getCompanies = asyncHandler(async (req, res) => {
  const companies = await User.find({
    role: "employer",
    "userProfile.doneOnboarding": true,
    "userProfile.jobListings.0": { $exists: true },
  }).select(
    "userProfile.companyName userProfile.companyLogo userProfile.jobListings userProfile.companySize userProfile.companySocialProfiles"
  );

  for (let company of companies) {
    for (let i = 0; i < company.userProfile.jobListings.length; i++) {
      const job = await Job.findById(company.userProfile.jobListings[i]).select(
        "title location _id"
      );
      company.userProfile.jobListings[i] = job;
    }
  }

  res
    .status(200)
    .json(new ApiResponse(200, companies, "Companies fetched successfully"));
});

const getSavedJobs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const savedJobs = user.userProfile.savedJobs;

  for (let i = 0; i < savedJobs.length; i++) {
    let job = await Job.findById(savedJobs[i])
      .populate({
        path: "employer",
        select: "userProfile.companyLogo  userProfile.companyName",
      })
      .select("salaryRange _id title location");
    savedJobs[i] = job;
  }
  res
    .status(200)
    .json(new ApiResponse(200, savedJobs, "Saved jobs fetched successfully"));
});

const removeSavedJob = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;
  const jobId = req.params.id;

  if (role !== "jobSeeker") {
    throw new ApiError(403, "Only job seekers are authorized to remove a job");
  }
  const user = await User.findById(_id);
  const index = user.userProfile.savedJobs
    .map((id) => id.toString())
    .indexOf(jobId.toString());

  if (index === -1) {
    throw new ApiError(400, "Job is not saved");
  }

  user.userProfile.savedJobs.splice(index, 1);
  user.markModified("userProfile.savedJobs");
  await user.save();
  return res

    .status(200)
    .json(
      new ApiResponse(200, {}, "Successfully removed job from saved jobs list")
    );
});

// ── AI Match Score ──────────────────────────────────────────────────────────
const getMatchScore = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;
  const { jobId, isExternal } = req.body;

  if (role !== "jobSeeker") {
    throw new ApiError(403, "Only job seekers can get a match score");
  }
  if (!jobId) {
    throw new ApiError(400, "jobId is required");
  }

  // Fetch user profile
  const user = await User.findById(_id).select("userProfile");
  if (!user) throw new ApiError(404, "User not found");

  // Fetch job — try internal first, then external
  let job = null;
  if (isExternal) {
    job = await ExternalJob.findById(jobId);
    if (job) {
      job = job.toObject();
      job.employer = { userProfile: { companyName: job.company } };
    }
  } else {
    job = await Job.findById(jobId)
      .populate({ path: "employer", select: "userProfile.companyName" })
      .lean();
  }

  if (!job) throw new ApiError(404, "Job not found");

  const result = await generateMatchScore(user.userProfile, job);
  if (!result) {
    throw new ApiError(500, "Failed to generate match score. Please try again.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Match score generated successfully"));
});

export {
  ping,
  authPing,
  getJobs,
  getJobById,
  postJob,
  sendJobDescription,
  applyForJob,
  saveJob,
  getJobLocations,
  getCompanies,
  getSavedJobs,
  removeSavedJob,
  getMatchScore,
};

