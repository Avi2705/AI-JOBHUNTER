import type { User } from "./user";
import type { Job } from "./job";

export interface ApplicationData {
  applicantProfile: User;
  jobDetails: Pick<Job, "_id" | "title">;
}

export interface CompanyStats {
  totalJobSeekers: number;
  totalEmployers: number;
  totalJobs: number;
}

export interface SyncStats {
  total: number;
  recentlySynced: number;
  bySource: Array<{ _id: string; count: number }>;
}
