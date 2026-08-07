import { apiCall } from "./apiBase";
import type {
  ApiResponse,
  User,
  MatchScoreResult,
  ATSScoreResult,
  ProfileGapResult,
} from "../types";

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
  role: "jobSeeker" | "employer";
  userProfile: Record<string, unknown>;
}

export const userService = {
  login,
  signup,
  logout,
  getCurrentUser,
  updateProfilePicture,
  updateUserProfile,
  addSkill,
  removeSkill,
  updateResume,
  saveJob,
  applyForJob,
  removeSavedJob,
  getPublicProfile,
  getJobMatchScore,
  scoreResume,
  getProfileGapAnalysis,
};

async function login(payload: LoginPayload): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
  return apiCall("post", "/users/login", payload);
}

async function signup(payload: SignupPayload): Promise<ApiResponse<void>> {
  return apiCall("post", "/users/signup", payload);
}

async function logout(): Promise<ApiResponse<void>> {
  return apiCall("get", "/users/logout");
}

async function getCurrentUser(): Promise<ApiResponse<User>> {
  return apiCall("get", "/users/profile");
}

async function updateProfilePicture(file: File): Promise<ApiResponse<User>> {
  const formData = new FormData();
  formData.append("profilePicture", file);
  return apiCall("post", "/users/profile-picture", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

async function updateUserProfile(data: Record<string, unknown>): Promise<ApiResponse<User>> {
  return apiCall("patch", "/users/profile/jobseeker", data);
}

async function addSkill(skill: string): Promise<ApiResponse<string[]>> {
  return apiCall("post", "/users/add-skill", { skill });
}

async function removeSkill(skill: string): Promise<ApiResponse<void>> {
  return apiCall("post", "/users/remove-skill", { skill });
}

async function updateResume(resume: string): Promise<ApiResponse<void>> {
  return apiCall("post", "/users/resume", { resume });
}

async function saveJob(id: string): Promise<ApiResponse<void>> {
  return apiCall("post", `/save/${id}`);
}

async function applyForJob(id: string): Promise<ApiResponse<void>> {
  return apiCall("post", `/apply/${id}`);
}

async function removeSavedJob(jobId: string): Promise<ApiResponse<void>> {
  return apiCall("post", `/remove-saved-job/${jobId}`);
}

async function getPublicProfile(id: string): Promise<ApiResponse<User>> {
  return apiCall("get", `/users/public-profile/${id}`);
}

async function getJobMatchScore(
  jobId: string,
  isExternal: boolean
): Promise<ApiResponse<MatchScoreResult>> {
  return apiCall("post", "/match-score", { jobId, isExternal });
}

// ── ATS Score ─────────────────────────────────────────────────────────────────

export interface ScoreResumePayload {
  resumeUrl?: string;           // Cloudinary URL of the uploaded resume
  jobId?: string;               // If provided → job-specific score
  isExternal?: boolean;
}

async function scoreResume(payload: ScoreResumePayload): Promise<ApiResponse<ATSScoreResult>> {
  return apiCall("post", "/users/resume/score", payload);
}

// ── Profile Gap Analysis ──────────────────────────────────────────────────────

async function getProfileGapAnalysis(): Promise<ApiResponse<ProfileGapResult>> {
  return apiCall("post", "/users/profile/gap-analysis");
}
