import { apiCall } from "./apiBase";
import type { ApiResponse, User, AnyJob, CompanyStats, SyncStats } from "../types";

export const adminService = {
  getStats,
  getAllUsers,
  deleteUser,
  createUser,
  createCompany,
  getAllJobs,
  deleteJob,
  triggerSync,
  getSyncStats,
  getOAuthSettings,
  updateOAuthSettings,
  resetAiLimits,
};

export interface CreateUserPayload {
  email: string;
  password: string;
  name: string;
}

export interface CreateCompanyPayload {
  email: string;
  password: string;
  companyName: string;
  companySize?: string;
}

// ── OAuth provider settings (admin-controlled) ───────────────────────────────
export interface OAuthSettings {
  google:   { enabled: boolean };
  github:   { enabled: boolean };
  linkedin: { enabled: boolean };
}

async function getStats(): Promise<ApiResponse<CompanyStats>> {
  return apiCall("get", "/admin/stats");
}

async function getAllUsers(role?: "jobSeeker" | "employer"): Promise<ApiResponse<User[]>> {
  const url = role ? `/admin/users?role=${role}` : "/admin/users";
  return apiCall("get", url);
}

async function deleteUser(id: string): Promise<ApiResponse<void>> {
  return apiCall("delete", `/admin/users/${id}`, {});
}

async function createUser(data: CreateUserPayload): Promise<ApiResponse<User>> {
  return apiCall("post", "/admin/users", data);
}

async function createCompany(data: CreateCompanyPayload): Promise<ApiResponse<User>> {
  return apiCall("post", "/admin/companies", data);
}

async function getAllJobs(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/admin/jobs");
}

async function deleteJob(id: string): Promise<ApiResponse<void>> {
  return apiCall("delete", `/admin/jobs/${id}`, {});
}

export interface SyncResult {
  results: Record<string, string>;
  errors:  Record<string, string>;
  stats:   SyncStats;
}

async function triggerSync(): Promise<ApiResponse<SyncResult>> {
  // Sync hits 6 external APIs — give it up to 3 minutes
  return apiCall("post", "/admin/sync/trigger", {}, { timeout: 180_000 });
}

async function resetAiLimits(): Promise<ApiResponse<{ updated: number }>> {
  return apiCall("post", "/admin/reset-ai-limits", {});
}

async function getSyncStats(): Promise<ApiResponse<SyncStats>> {
  return apiCall("get", "/admin/sync/stats");
}

async function getOAuthSettings(): Promise<ApiResponse<OAuthSettings>> {
  return apiCall("get", "/admin/oauth-settings");
}

async function updateOAuthSettings(
  settings: Partial<OAuthSettings>
): Promise<ApiResponse<OAuthSettings>> {
  return apiCall("patch", "/admin/oauth-settings", settings);
}
