import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";
import type { ISalaryRange } from "../models/externalJob.model.js";

const CATEGORIES = ["software-dev","devops-sysadmin","product","design","data","qa"];

export const fetchRemotiveJobs = async (): Promise<RawJob[]> => {
  const allJobs: RawJob[] = [];
  const seenIds = new Set<string>();

  for (const category of CATEGORIES) {
    try {
      const response = await axios.get<{ jobs: Array<Record<string, unknown>> }>(
        "https://remotive.com/api/remote-jobs",
        { params: { category, limit: 50 }, headers: { "User-Agent": "JobHunter/1.0" }, timeout: 15000 }
      );
      for (const job of (response.data?.jobs ?? [])) {
        const id = String(job["id"]);
        if (seenIds.has(id)) continue;
        seenIds.add(id);
        const text = ((job["candidate_required_location"] as string) || "").toLowerCase();
        const isIndia = !text || text.includes("worldwide") || text.includes("anywhere") ||
          text.includes("india") || text.includes("asia") || text.includes("remote");
        if (!isIndia) continue;

        allJobs.push({
          source: "remotive", sourceJobId: id,
          sourceUrl:   (job["url"]          as string) || "",
          title:       (job["title"]         as string) || "Untitled",
          company:     (job["company_name"]  as string) || "Unknown",
          companyLogo: (job["company_logo"]  as string) || "",
          description: stripHtml((job["description"] as string) || ""),
          location:    (job["candidate_required_location"] as string) || "Remote / India",
          type:        mapJobType(job["job_type"] as string),
          workMode:    "Remote",
          salaryRange: parseSalary(job["salary"] as string),
          skills:      (job["tags"] as string[]) || [],
          datePosted:  job["publication_date"] ? new Date(job["publication_date"] as string) : new Date(),
        });
      }
      await sleep(200);
    } catch (err) { console.warn(`Remotive skip (${category}): ${(err as Error).message}`); }
  }
  return allJobs;
};

const mapJobType = (type?: string): string => {
  if (!type) return "Full-time";
  const t = type.toLowerCase();
  if (t.includes("contract"))  return "Freelance";
  if (t.includes("part"))      return "Part-time";
  if (t.includes("intern"))    return "Internship";
  if (t.includes("freelance")) return "Freelance";
  return "Full-time";
};

const parseSalary = (salaryStr?: string): ISalaryRange | undefined => {
  if (!salaryStr) return undefined;
  const nums = salaryStr.replace(/,/g, "").match(/\d+/g);
  if (!nums?.length) return undefined;
  return {
    from:     parseInt(nums[0]),
    to:       parseInt(nums[1] ?? nums[0]),
    currency: salaryStr.includes("₹") ? "INR" : "USD",
  };
};

const stripHtml = (html: string): string => {
  if (!html) return "";
  return html
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n\s*\n/g, "\n\n")
    .trim();
};

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
