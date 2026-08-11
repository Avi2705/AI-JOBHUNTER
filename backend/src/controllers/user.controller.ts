import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User, IJobSeekerProfile } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../utils/cloudinary.service.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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

import crypto from "crypto";

// __dirname = backend/src  →  ../../uploads = project root uploads/
// This is absolute and reliable regardless of process.cwd()
const PROJECT_UPLOADS = path.resolve(__dirname, "../../uploads");

const getProjectUploadsDir = (subDir: string): string => {
  const target = path.join(PROJECT_UPLOADS, subDir);
  if (!fs.existsSync(target)) fs.mkdirSync(target, { recursive: true });
  return target;
};

export const updateProfilePicture = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError(400, "Profile picture is required");

  let user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const oldProfile = user.userProfile as IJobSeekerProfile;
  const oldPicture = oldProfile.profilePicture;
  const localPath  = req.file.path;
  let fileUrl      = "";

  // Upload to Cloudinary if available
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    try {
      const uploaded = await uploadOnCloudinary(localPath);
      if (uploaded?.url) {
        fileUrl = uploaded.url;
      }
    } catch (err) {
      console.warn("Cloudinary upload failed, falling back to local storage:", (err as Error).message);
    }
  }

  // Fallback to local storage if Cloudinary upload was not used or failed
  if (!fileUrl) {
    const uploadsDir = getProjectUploadsDir("profile-pictures");
    const ext = path.extname(req.file!.originalname) || ".jpg";
    const safeName = `pfp_${req.user!._id}_${Date.now()}${ext}`;
    const destPath = path.join(uploadsDir, safeName);

    if (fs.existsSync(localPath)) {
      fs.renameSync(localPath, destPath);
    }
    fileUrl = `/uploads/profile-pictures/${safeName}`;
  }

  const updateQuery: Record<string, string> = {
    "userProfile.profilePicture": fileUrl,
  };
  if (user.role === "employer") {
    updateQuery["userProfile.companyLogo"] = fileUrl;
  }

  user = await User.findByIdAndUpdate(
    req.user!._id,
    { $set: updateQuery },
    { new: true }
  ).select("-password");

  const DEFAULT_PIC = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";
  if (oldPicture && oldPicture !== DEFAULT_PIC && oldPicture.includes("cloudinary.com")) {
    try {
      const parts = oldPicture.split("/");
      const imageId = parts[parts.length - 1].split(".")[0];
      await deleteFromCloudinary(imageId);
    } catch (error) {
      console.warn(`Could not delete old Cloudinary picture: ${(error as Error).message}`);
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

  const file = req.file;
  if (!file) throw new ApiError(400, "Resume file is missing");

  // Accept PDF, DOC, and DOCX formats
  const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = [".pdf", ".doc", ".docx"];

  if (!allowedMimeTypes.includes(file.mimetype) && !allowedExtensions.includes(ext)) {
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    throw new ApiError(400, "Only PDF, DOC, and DOCX files are allowed for resume upload");
  }

  let fileUrl = "";

  // Upload to Cloudinary if available
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    try {
      const uploaded = await uploadOnCloudinary(file.path);
      if (uploaded?.secure_url || uploaded?.url) {
        fileUrl = uploaded.secure_url || uploaded.url;
      }
    } catch (err) {
      console.warn("Cloudinary resume upload failed, falling back to local storage:", (err as Error).message);
    }
  }

  // Fallback to local storage
  if (!fileUrl) {
    const uploadsDir = getProjectUploadsDir("resumes");

    const safeName = `resume_${req.user!._id}_${Date.now()}${ext || ".pdf"}`;
    const destPath = path.join(uploadsDir, safeName);

    if (fs.existsSync(file.path)) {
      fs.renameSync(file.path, destPath);
    }
    fileUrl = `/uploads/resumes/${safeName}`;
  }

  // Save URL to user profile
  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  profile.resume = fileUrl;
  user.markModified("userProfile.resume");
  await user.save();

  return res.status(200).json(
    new ApiResponse(200, { url: fileUrl }, "Resume uploaded successfully")
  );
});

export const viewResume = asyncHandler(async (req: Request, res: Response) => {
  const targetId = req.params.id || req.user?._id;
  if (!targetId) throw new ApiError(400, "User ID is required");

  const user = await User.findById(targetId);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  const resumeUrl = profile?.resume || "";

  if (resumeUrl.startsWith("http://") || resumeUrl.startsWith("https://")) {
    return res.redirect(resumeUrl);
  }

  const cleanPath = resumeUrl.replace(/^\/uploads\//, "").replace(/^uploads\//, "");
  const baseName = path.basename(cleanPath);
  const possiblePaths = [
    path.join(PROJECT_UPLOADS, "resumes", baseName),
    path.join(PROJECT_UPLOADS, cleanPath),
  ];

  let filePath = "";
  for (const p of possiblePaths) {
    if (baseName && fs.existsSync(p)) {
      filePath = p;
      break;
    }
  }

  // Fallback: scan resumes dir for resume_<userId>_* pattern
  if (!filePath) {
    const resumesDir = path.join(PROJECT_UPLOADS, "resumes");
    if (fs.existsSync(resumesDir)) {
      const files = fs.readdirSync(resumesDir);
      const match = files
        .filter((f) => f.startsWith(`resume_${targetId}`))
        .sort((a, b) => b.localeCompare(a))[0];
      if (match) filePath = path.join(resumesDir, match);
    }
  }

  if (!filePath) {
    throw new ApiError(404, "Resume file not found on server disk");
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = ext === ".pdf"
    ? "application/pdf"
    : ext === ".docx"
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : "application/msword";

  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `inline; filename="${path.basename(filePath)}"`);
  const stream = fs.createReadStream(filePath);
  return stream.pipe(res);
});

export const downloadResume = asyncHandler(async (req: Request, res: Response) => {
  const targetId = req.params.id || req.user?._id;
  if (!targetId) throw new ApiError(400, "User ID is required");

  const user = await User.findById(targetId);
  if (!user) throw new ApiError(404, "User not found");

  const profile = user.userProfile as IJobSeekerProfile;
  const resumeUrl = profile?.resume || "";

  if (resumeUrl.startsWith("http://") || resumeUrl.startsWith("https://")) {
    return res.redirect(resumeUrl);
  }

  const cleanPath = resumeUrl.replace(/^\/uploads\//, "").replace(/^uploads\//, "");
  const baseName = path.basename(cleanPath);
  const possiblePaths = [
    path.join(PROJECT_UPLOADS, "resumes", baseName),
    path.join(PROJECT_UPLOADS, cleanPath),
  ];

  let filePath = "";
  for (const p of possiblePaths) {
    if (baseName && fs.existsSync(p)) {
      filePath = p;
      break;
    }
  }

  // Fallback: scan resumes dir for resume_<userId>_* pattern
  if (!filePath) {
    const resumesDir = path.join(PROJECT_UPLOADS, "resumes");
    if (fs.existsSync(resumesDir)) {
      const files = fs.readdirSync(resumesDir);
      const match = files
        .filter((f) => f.startsWith(`resume_${targetId}`))
        .sort((a, b) => b.localeCompare(a))[0];
      if (match) filePath = path.join(resumesDir, match);
    }
  }

  if (!filePath) {
    throw new ApiError(404, "Resume file not found on server disk");
  }

  return res.download(filePath, path.basename(filePath));
});

export const deleteResume = asyncHandler(async (req: Request, res: Response) => {
  if (req.user!.role !== "jobSeeker") throw new ApiError(401, "Unauthorized");
  const user = await User.findById(req.user!._id);
  if (!user) throw new ApiError(404, "User not found");
  const profile = user.userProfile as IJobSeekerProfile;
  const resumeUrl = profile.resume;
  if (!resumeUrl) {
    return res.status(400).json(new ApiResponse(400, {}, "No resume to delete"));
  }
  if (!resumeUrl.startsWith("http")) {
    const filePath = path.join(__dirname, `../../../${resumeUrl}`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } else if (resumeUrl.includes("cloudinary.com")) {
    try {
      const parts = resumeUrl.split("/");
      const publicId = parts[parts.length - 1].split(".")[0];
      await deleteFromCloudinary(publicId);
    } catch (e) {
      console.warn("Could not delete resume from Cloudinary:", (e as Error).message);
    }
  }
  profile.resume = "";
  user.markModified("userProfile.resume");
  await user.save();
  return res.status(200).json(new ApiResponse(200, {}, "Resume deleted successfully"));
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  if (!email) throw new ApiError(400, "Email is required");

  const user = await User.findOne({ email: email.toLowerCase() });
  
  // Generic success message to prevent account enumeration attacks
  const successMsg = "If an account exists for this email, a password reset link has been sent.";

  if (!user) {
    return res.status(200).json(new ApiResponse(200, {}, successMsg));
  }

  // Generate 32-byte secure random token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour expiry
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${resetToken}`;
  console.log(`[PASSWORD RESET LINK for ${user.email}]: ${resetUrl}`);

  return res.status(200).json(new ApiResponse(200, { resetUrl }, successMsg));
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  if (!token) throw new ApiError(400, "Token is required");
  if (!newPassword || newPassword.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long");
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, "Password reset token is invalid or has expired");
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Password updated successfully. You can now log in."));
});

// ── GET /users/debug-profile — shows raw savedJobs + applications from DB ─────
export const debugProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!._id)
    .select("email userProfile.savedJobs userProfile.applications userProfile.name")
    .lean();
  return res.status(200).json(new ApiResponse(200, {
    email: (user as any).email,
    name: (user as any).userProfile?.name,
    savedJobIds: (user as any).userProfile?.savedJobs ?? [],
    applicationIds: (user as any).userProfile?.applications ?? [],
    savedJobCount: ((user as any).userProfile?.savedJobs ?? []).length,
    applicationCount: ((user as any).userProfile?.applications ?? []).length,
  }, "Debug profile"));
});

export const userPublicProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id).select(
    "email _id userProfile.profilePicture userProfile.address userProfile.bio userProfile.location userProfile.yearsOfExperience userProfile.socialProfiles userProfile.workExperience userProfile.education userProfile.skills userProfile.name userProfile.resume"
  );
  if (!user) throw new ApiError(404, "User not found");
  return res.status(200).json(new ApiResponse(200, user, "User profile fetch successful"));
});
