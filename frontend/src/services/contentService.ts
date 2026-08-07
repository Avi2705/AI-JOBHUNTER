import { apiCall } from "./apiBase";
import type { ApiResponse, AnyJob, PaginatedResponse, JobFilters } from "../types";

export const contentService = {
  getJobs,
  getSingleJob,
  getJobLocations,
  getCompanies,
  getSavedJobs,
};

async function getJobs(
  filters: JobFilters
): Promise<ApiResponse<PaginatedResponse<AnyJob>>> {
  const params = new URLSearchParams();

  if (filters.search)    params.append("search",    filters.search);
  if (filters.location)  params.append("location",  filters.location);
  if (filters.datePosted) params.append("datePosted", filters.datePosted);
  if (filters.page)      params.append("page",  String(filters.page));
  if (filters.limit)     params.append("limit", String(filters.limit));

  if (filters.experience && filters.experience < 30) {
    params.append("experience", String(filters.experience));
  }
  if (
    filters.salaryRange &&
    (filters.salaryRange.from > 0 || filters.salaryRange.to < 10_000_000_000)
  ) {
    params.append("salaryFrom", String(filters.salaryRange.from));
    params.append("salaryTo",   String(filters.salaryRange.to));
  }

  filters.jobTypes?.forEach((t) => params.append("type", t));
  filters.workMode?.forEach((m) => params.append("workMode", m));

  return apiCall("get", "/jobs", null, { params });
}

async function getSingleJob(id: string): Promise<ApiResponse<AnyJob>> {
  return apiCall("get", `/jobs/${id}`);
}

async function getJobLocations(location: string): Promise<ApiResponse<string[]>> {
  return apiCall("get", "/job-locations", null, { params: { search: location } });
}

async function getCompanies(): Promise<ApiResponse<unknown[]>> {
  return apiCall("get", "/companies");
}

async function getSavedJobs(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/users/saved-jobs");
}
