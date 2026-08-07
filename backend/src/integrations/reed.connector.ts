import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";
import type { ISalaryRange } from "../models/externalJob.model.js";

export const fetchReedJobs = async (): Promise<RawJob[]> => {
  const apiKey = process.env.REED_API_KEY;
  if (!apiKey) { console.warn("⚠️  Reed: REED_API_KEY not set — skipping."); return []; }

  const allJobs: RawJob[] = [];

  try {
    const response = await axios.get<{ results: Array<Record<string, unknown>> }>(
      "https://www.reed.co.uk/api/1.0/search",
      {
        params: { keywords: "software developer", resultsToTake: 25 },
        auth:   { username: apiKey, password: "" },
        timeout: 15000,
      }
    );

    for (const job of (response.data?.results ?? [])) {
      const isRemote =
        (job["locationName"] as string)?.toLowerCase().includes("remote") ||
        (job["jobTitle"]     as string)?.toLowerCase().includes("remote");

      allJobs.push({
        source: "reed", sourceJobId: String(job["jobId"]),
        sourceUrl:   (job["jobUrl"] as string) || "",
        title:       (job["jobTitle"]    as string) || "Untitled",
        company:     (job["employerName"] as string) || "Unknown",
        companyLogo: "",
        description: (job["jobDescription"] as string) || (job["summary"] as string) || "",
        location:    (job["locationName"] as string) || "UK",
        type:        "Full-time",
        workMode:    isRemote ? "Remote" : "Onsite",
        salaryRange: {
          from: Math.round((job["minimumSalary"] as number) || 0),
          to:   Math.round((job["maximumSalary"] as number) || 0),
          currency: "GBP",
        } as ISalaryRange,
        skills:      [],
        datePosted:  parseDate(job["date"] as string) ?? new Date(),
        ...(parseDate(job["expirationDate"] as string) && {
          applicationDeadline: parseDate(job["expirationDate"] as string)!
        }),
      });
    }
  } catch (err) { console.error("Reed fetch error:", (err as Error).message); }

  return allJobs;
};

const parseDate = (val?: string): Date | null => {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
};
