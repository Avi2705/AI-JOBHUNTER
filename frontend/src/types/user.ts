import type { ObjectId } from "./common";

export type UserRole = "jobSeeker" | "employer" | "admin";

// ── Social profiles ───────────────────────────────────────────────────────────
export interface SocialProfiles {
  github?: string;
  twitter?: string;
  linkedin?: string;
  portfolioWebsite?: string;
}

// ── Education ─────────────────────────────────────────────────────────────────
export interface Education {
  _id?: string;
  institution?: string;
  degree?: string;
  fieldOfStudy?: string;
  startYear?: number;
  endYear?: number;
}

// ── Work Experience ───────────────────────────────────────────────────────────
export interface WorkExperience {
  _id?: string;
  jobTitle?: string;
  company?: {
    name?: string;
    logoUrl?: string;
  };
  startMonth?: string;
  endMonth?: string;
  description?: string;
}

// ── Address ───────────────────────────────────────────────────────────────────
export interface Address {
  city?: string;
  country?: string;
  state?: string;
}

// ── Job Seeker profile ────────────────────────────────────────────────────────
export interface JobSeekerProfile {
  name?: string;
  primaryRole?: string;
  bio?: string;
  location?: string;
  address?: Address;
  profilePicture?: string;
  resume?: string;
  skills?: string[];
  education?: Education[];
  workExperience?: WorkExperience[];
  socialProfiles?: SocialProfiles;
  savedJobs?: ObjectId[];
  applications?: ObjectId[];
  certifications?: string[];
  languages?: string[];
  interests?: string[];
  yearsOfExperience?: number;
  doneOnboarding?: boolean;
  aiUseLimit?: number;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  contactNumber?: string;
  jobPreferences?: Record<string, unknown>;
  publicProfile?: boolean;
}

// ── Employer (company) profile ────────────────────────────────────────────────
export interface EmployerProfile {
  companyName?: string;
  companyDescription?: string;
  companySize?: string;
  companyLogo?: string;
  companySocialProfiles?: SocialProfiles;
  jobListings?: ObjectId[];
  employeeBenefits?: string[];
  doneOnboarding?: boolean;
  aiUseLimit?: number;
}

export type UserProfile = JobSeekerProfile | EmployerProfile;

// ── Full user document ────────────────────────────────────────────────────────
export interface User {
  _id: string;
  username: string;
  email: string;
  role: UserRole;
  userProfile: UserProfile;
  createdAt?: string;
  updatedAt?: string;
}

// ── Auth slice state ──────────────────────────────────────────────────────────
export interface AuthState {
  status: boolean;
  userData: User | null;
  isLoading: boolean;
}
