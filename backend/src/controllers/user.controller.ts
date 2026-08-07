import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User, IJobSeekerProfile } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../utils/cloudinary.service.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
  maxAge: 1000 * 60 * 60 * 24 * 7,
};

const clearCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
};

const generateTokens = async (userId: unknown) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(500, "User not found while generating tokens");
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

export const ping = (_req: Request, res: Response) => {
  res.send("User API is working");
};

export const authPing = (_req: Request, res: Response) => {
  res.send("User Auth is working");
};

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, role, userProfile } = req.body as {
    email: string; password: string; role: string; userProfile: unknown;
  };

  if (!email?.trim() || !password?.trim())
    throw new ApiError(400, "All fields are required");

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "User already exists");

  const username = email.split("@")[0] + "_" + Date.now();
  const user = await User.create({
    email: email.toLowerCase(),
    username: username.toLowerCase(),
    password,
    role,
    userProfile,
  });

  const created = await User.findById(user._id).select("-password -refreshToken");
  if (!created) throw new ApiError(500, "Something went wrong while registering the user");

  return res.status(201).json(new ApiResponse(201, {}, "User registered successfully"));
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email) throw new ApiError(400, "Email is required");
  if (!password) throw new ApiError(400, "Password is required");

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new ApiError(404, "User not found");

  const isValid = await user.isPasswordCorrect(password);
  if (!isValid) throw new ApiError(401, "Invalid user credentials");

  const { refreshToken, accessToken } = await generateTokens(user._id);

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(200, { accessToken, refreshToken }, "User login successful"));
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  await User.findByIdAndUpdate(
    req.user!._id,
    { $unset: { refreshToken: 1 } },
    { new: true }
  );
  return res
    .status(200)
    .clearCookie("accessToken", clearCookieOptions)
    .clearCookie("refreshToken", clearCookieOptions)
    .json(new ApiResponse(200, {}, "User logged out"));
});

export const getUserProfile = asyncHandler(async (req: Request, res: Response) => {
  return res.status(200).json(new ApiResponse(200, req.user, "User profile fetch successful"));
});

export const updateUserProfile = asyncHandler(async (req: Request, res: Response) => {
  const allowedUpdates = [
    "contactNumber", "address", "dateOfBirth", "gender", "nationality",
    "savedJobs", "profilePicture", "resume", "certifications", "languages",
    "interests", "projectExperience", "name", "location", "primaryRole",
    "yearsOfExperience", "bio", "skills", "education", "workExperience",
    "applications", "socialProfiles", "publicProfile", "jobPreferences",
    "doneOnboarding", "companyName", "companyDescription", "companySize",
    "companyLogo", "companySocialProfiles",
  ];

  const updates = Object.keys(req.body);
  const invalid = updates.filter((u) => !allowedUpdates.includes(u));
  if (invalid.length) throw new ApiError(400, `Invalid updates! ${invalid.join(", ")}`);

  const profileUpdates: Record<string, unknown> = {};
  updates.forEach((u) => { profileUpdates[`userProfile.${u}`] = req.body[u]; });

  const user = await User.findByIdAndUpdate(
    req.user!._id,
    profileUpdates,
    { new: true, runValidators: true }
  ).select("-password");

  if (!user) return res.status(404).json(new ApiResponse(404, null, "User not found"));

  return res.status(200).json(new ApiResponse(200, user, "User profile updated successfully"));
});

export const updateProfilePicture = asyncHandler(async (req: Request, res: Response) => {
  const localPath = req.file?.path;
  if (!localPath) throw new ApiError(400, "Profile picture file is missing");

  let user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const oldPicture = (user.userProfile as IJobSeekerProfile)?.profilePicture;
  const uploaded = await uploadOnCloudinary(localPath);
  if (!uploaded?.url) throw new ApiError(400, "Error while uploading profile picture");

  const field = user.role === "employer" ? "userProfile.companyLogo" : "userProfile.profilePicture";
  user = await User.findByIdAndUpdate(
    req.user!._id,
    { $set: { [field]: uploaded.url } },
    { new: true }
  ).select("-password");

  const DEFAULT_PIC = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";
  if (oldPicture && oldPicture !== DEFAULT_PIC) {
    try {
      const parts = oldPicture.split("/");
      const imageId = parts[parts.length - 1].split(".")[0];
      await deleteFromCloudinary(imageId);
    } catch (error) {
      throw new ApiError(304, `Error deleting old picture: ${(error as Error).message}`);
    }
  }

  return res.status(200).json(new ApiResponse(200, user, "Profile picture updated successfully"));
});

export const addSkill = asyncHandler(async (req: Request, res: Response) => {
  const { skill } = req.body as { skill: string };
  if (req.user!.role !== "jobSeeker") throw new ApiError(401, "Unauthorized");
  if (!skill) throw new ApiError(400, "Skill is required");

  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  if (!profile.skills) profile.skills = [];
  profile.skills.push(skill);
  user.markModified("userProfile.skills");
  await user.save();

  return res.status(200).json(new ApiResponse(200, profile.skills, "Skills updated successfully"));
});

export const removeSkill = asyncHandler(async (req: Request, res: Response) => {
  const { skill } = req.body as { skill: string };
  if (req.user!.role !== "jobSeeker") throw new ApiError(401, "Unauthorized");
  if (!skill) throw new ApiError(400, "Skill is required");

  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  profile.skills = (profile.skills ?? []).filter((s) => s !== skill);
  user.markModified("userProfile.skills");
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Skill removed successfully"));
});

export const updateResume = asyncHandler(async (req: Request, res: Response) => {
  const { resume } = req.body as { resume: string };
  if (req.user!.role !== "jobSeeker") throw new ApiError(401, "Unauthorized");
  if (!resume) throw new ApiError(400, "Resume is required");

  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  profile.resume = resume;
  user.markModified("userProfile.resume");
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Resume updated successfully"));
});

export const uploadResume = asyncHandler(async (req: Request, res: Response) => {
  if (req.user!.role !== "jobSeeker") throw new ApiError(401, "Unauthorized");

  const localPath = req.file?.path;
  if (!localPath) throw new ApiError(400, "Resume file is missing");

  // Validate it's a PDF
  const mimetype = req.file?.mimetype ?? "";
  if (mimetype !== "application/pdf") {
    throw new ApiError(400, "Only PDF files are allowed for resume upload");
  }

  const uploaded = await uploadOnCloudinary(localPath);
  if (!uploaded?.url) throw new ApiError(500, "Failed to upload resume. Please try again.");

  // Save URL to user profile
  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  profile.resume = uploaded.url;
  user.markModified("userProfile.resume");
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, { url: uploaded.url }, "Resume uploaded successfully")
  );
});

export const userPublicProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select(
    "email _id userProfile.profilePicture userProfile.address userProfile.bio userProfile.location userProfile.yearsOfExperience userProfile.socialProfiles userProfile.workExperience userProfile.education userProfile.skills userProfile.name userProfile.resume"
  );
  if (!user) throw new ApiError(404, "User not found");
  return res.status(200).json(new ApiResponse(200, user, "User profile fetch successful"));
});
