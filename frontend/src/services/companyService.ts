import { apiCall } from "./apiBase";
import type { ApiResponse, ApplicationData, AnyJob } from "../types";

export const companyService = {
  postNewJob,
  getAllJobListings,
  getActiveJobListings,
  getNonActiveJobListings,
  getCompanyJobListings,
  generateJobDescription,
  getAllApplications,
  getShortListedCandidates,
  shortlistCandidate,
  removeApplication,
  removeFromShortlist,
};

async function getAllJobListings(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/company/listings");
}

async function getActiveJobListings(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/company/active-listings");
}

async function getNonActiveJobListings(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/company/non-active-listings");
}

async function getCompanyJobListings(): Promise<ApiResponse<AnyJob[]>> {
  return apiCall("get", "/company/listings");
}

async function getAllApplications(
  jobId?: string
): Promise<ApiResponse<ApplicationData[]>> {
  const url = jobId
    ? `/company/applications?jobId=${jobId}`
    : "/company/applications";
  return apiCall("get", url);
}

async function postNewJob(
  data: Record<string, unknown>
): Promise<ApiResponse<AnyJob>> {
  return apiCall("post", "/jobs", data);
}

async function generateJobDescription(
  data: Record<string, unknown>
): Promise<ApiResponse<string>> {
  return apiCall("post", "/generate-job-description", data);
}

async function getShortListedCandidates(): Promise<ApiResponse<ApplicationData[]>> {
  return apiCall("get", "/company/shortlisted-candidates");
}

async function shortlistCandidate(data: {
  jobId: string;
  applicantId: string;
}): Promise<ApiResponse<void>> {
  return apiCall("post", "/company/shortlist-candidate", data);
}

async function removeApplication(data: {
  jobId: string;
  applicantId: string;
}): Promise<ApiResponse<void>> {
  return apiCall("post", "/company/remove-from-applications", data);
}

async function removeFromShortlist(data: {
  jobId: string;
  applicantId: string;
}): Promise<ApiResponse<void>> {
  return apiCall("post", "/company/remove-from-shortlisted", data);
}
