import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";

// GET /api/v1/admin/users?role=jobSeeker|employer
const getAllUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;

  const query = {};
  if (role && ["jobSeeker", "employer"].includes(role)) {
    query.role = role;
  } else {
    query.role = { $in: ["jobSeeker", "employer"] };
  }

  const users = await User.find(query).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Users fetched successfully"));
});

// DELETE /api/v1/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (user.role === "admin") {
    throw new ApiError(403, "Cannot delete admin user");
  }

  if (user.role === "employer") {
    await Job.deleteMany({ employer: id });
  }

  await User.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "User deleted successfully"));
});

// POST /api/v1/admin/users  — create a job seeker
const createUser = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    throw new ApiError(400, "email, password and name are required");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "A user with this email already exists");
  }

  const username = email.split("@")[0] + "_" + Date.now();

  const user = await User.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    role: "jobSeeker",
    userProfile: { name },
  });

  const created = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(201)
    .json(new ApiResponse(201, created, "Job seeker created successfully"));
});

// POST /api/v1/admin/companies  — create a company (employer account)
const createCompany = asyncHandler(async (req, res) => {
  const { email, password, companyName, companySize } = req.body;

  if (!email || !password || !companyName) {
    throw new ApiError(400, "email, password and companyName are required");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "A company with this email already exists");
  }

  const username = email.split("@")[0] + "_" + Date.now();

  const user = await User.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    role: "employer",
    userProfile: {
      companyName,
      companySize: companySize || "",
      doneOnboarding: true,
    },
  });

  const created = await User.findById(user._id).select("-password -refreshToken");

  return res
    .status(201)
    .json(new ApiResponse(201, created, "Company created successfully"));
});

// GET /api/v1/admin/jobs
const getAllJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find()
    .populate({
      path: "employer",
      select: "userProfile.companyName userProfile.companyLogo",
    })
    .select("-applicants -shortlistedCandidates");

  return res
    .status(200)
    .json(new ApiResponse(200, jobs, "All jobs fetched successfully"));
});

// DELETE /api/v1/admin/jobs/:id
const deleteJob = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const job = await Job.findById(id);
  if (!job) {
    throw new ApiError(404, "Job not found");
  }

  await User.findByIdAndUpdate(job.employer, {
    $pull: { "userProfile.jobListings": id },
  });

  await Job.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Job deleted successfully"));
});

// GET /api/v1/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const [totalJobSeekers, totalEmployers, totalJobs] = await Promise.all([
    User.countDocuments({ role: "jobSeeker" }),
    User.countDocuments({ role: "employer" }),
    Job.countDocuments(),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { totalJobSeekers, totalEmployers, totalJobs },
      "Stats fetched successfully"
    )
  );
});

export { getAllUsers, deleteUser, createUser, createCompany, getAllJobs, deleteJob, getStats };
