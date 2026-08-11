import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";
import type { ISalaryRange } from "../models/externalJob.model.js";

/** Fetch full description from Reed's job detail endpoint */
const fetchReedJobDetail = async (
  jobId: number,
  apiKey: string
): Promise<string> => {
  try {
    const res = await axios.get<Record<string, unknown>>(
      `https://www.reed.co.uk/api/1.0/jobs/${jobId}`,
      { auth: { username: apiKey, password: "" }, timeout: 10000 }
    );
    return (res.data?.jobDescription as string) || "";
  } catch {
    return "";
  }
};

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

    // Fetch full descriptions in parallel (batched to avoid rate limits)
    const results = response.data?.results ?? [];
    const BATCH = 5;
    const withDescriptions: Array<{ job: Record<string, unknown>; fullDesc: string }> = [];

    for (let i = 0; i < results.length; i += BATCH) {
      const batch = results.slice(i, i + BATCH);
      const descriptions = await Promise.all(
        batch.map((job) => fetchReedJobDetail(job["jobId"] as number, apiKey))
      );
      batch.forEach((job, idx) => {
        withDescriptions.push({ job, fullDesc: descriptions[idx] });
      });
      // Small delay between batches to be polite to the API
      if (i + BATCH < results.length) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    for (const { job, fullDesc } of withDescriptions) {
      const isRemote =
        (job["locationName"] as string)?.toLowerCase().includes("remote") ||
        (job["jobTitle"]     as string)?.toLowerCase().includes("remote");

      // Prefer the full description; fall back to the truncated summary
      const description =
        fullDesc ||
        (job["jobDescription"] as string) ||
        (job["summary"]        as string) ||
        "";

      allJobs.push({
        source: "reed", sourceJobId: String(job["jobId"]),
        sourceUrl:   (job["jobUrl"] as string) || "",
        title:       (job["jobTitle"]    as string) || "Untitled",
        company:     (job["employerName"] as string) || "Unknown",
        companyLogo: "",
        description,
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
