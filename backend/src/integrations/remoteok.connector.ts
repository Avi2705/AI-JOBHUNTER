import axios from "axios";
import type { ISalaryRange } from "../models/externalJob.model.js";

export interface RawJob {
  source: string; sourceJobId: string; sourceUrl: string;
  title: string; company: string; companyLogo: string;
  description: string; location: string; type: string; workMode: string;
  salaryRange?: ISalaryRange; skills: string[]; datePosted: Date;
}

export const fetchRemoteOKJobs = async (): Promise<RawJob[]> => {
  const response = await axios.get<Array<Record<string, unknown>>>(
    "https://remoteok.com/api",
    { headers: { "User-Agent": "JobHunter/1.0 (job aggregator)" }, timeout: 15000 }
  );
  const jobs = response.data.slice(1);
  return jobs.map((job) => ({
    source:      "remoteok",
    sourceJobId: String(job["id"]),
    sourceUrl:   (job["url"] as string) || `https://remoteok.com/remote-jobs/${job["id"]}`,
    title:       (job["position"] as string) || "Untitled",
    company:     (job["company"]  as string) || "Unknown Company",
    companyLogo: (job["company_logo"] as string) || "",
    description: (job["description"] as string) || (job["position"] as string) || "",
    location:    (job["location"] as string)  || "Remote",
    type:        "Full-time",
    workMode:    "Remote",
    salaryRange: parseSalary(job["salary_min"] as string, job["salary_max"] as string),
    skills:      Array.isArray(job["tags"]) ? (job["tags"] as string[]) : [],
    datePosted:  job["date"] ? new Date(job["date"] as string) : new Date(),
  }));
};

const parseSalary = (min?: string, max?: string): ISalaryRange | undefined => {
  if (!min && !max) return undefined;
  return { from: parseInt(min ?? "0"), to: parseInt(max ?? "0"), currency: "USD" };
};
