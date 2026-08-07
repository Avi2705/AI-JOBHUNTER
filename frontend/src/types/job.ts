export type JobType     = "Full-time" | "Part-time" | "Internship" | "Freelance";
export type WorkMode    = "Onsite" | "Hybrid" | "Remote";
export type JobSource   = "remoteok" | "weworkremotely" | "adzuna" | "themuse" | "reed" | "remotive";

export interface SalaryRange {
  from?: number;
  to?: number;
  currency?: string;
}

export interface JobEmployer {
  _id?: string;
  userProfile?: {
    companyName?: string;
    companyLogo?: string;
  };
}

// ── Internal job (posted by employer in the platform) ────────────────────────
export interface Job {
  _id: string;
  title: string;
  description: string;
  responsibilities?: string[];
  requirements?: string[];
  skills?: string[];
  education?: string;
  experience?: number;
  salaryRange?: SalaryRange;
  type: JobType;
  workMode: WorkMode;
  location?: string;
  datePosted: string;
  employer: JobEmployer;
  numberOfOpenings?: number;
  numberOfApplicants?: number;
  benefits?: string[];
  applicationDeadline?: string;
  additionalRequirements?: string;
  urgent?: boolean;
  active?: boolean;
  // External-job-specific fields (present when isExternal=true)
  isExternal?: false;
}

// ── External job (fetched from job boards) ───────────────────────────────────
export interface ExternalJob {
  _id: string;
  title: string;
  description: string;
  responsibilities?: string[];
  requirements?: string[];
  skills?: string[];
  experience?: number;
  salaryRange?: SalaryRange;
  type: JobType;
  workMode: WorkMode;
  location: string;
  datePosted: string;
  employer: JobEmployer;
  benefits?: string[];
  numberOfApplicants?: number;
  active?: boolean;
  isExternal: true;
  source: JobSource;
  sourceUrl: string;
}

export type AnyJob = Job | ExternalJob;

// ── Job filters sent to the API ───────────────────────────────────────────────
export interface JobFilters {
  search?: string;
  location?: string;
  datePosted?: string;
  jobTypes?: JobType[];
  experience?: number;
  salaryRange?: { from: number; to: number };
  workMode?: WorkMode[];
  page?: number;
  limit?: number;
}
