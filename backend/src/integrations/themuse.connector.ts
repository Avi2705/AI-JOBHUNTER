import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";

export const fetchTheMuseJobs = async (): Promise<RawJob[]> => {
  const apiKey  = process.env.THEMUSE_API_KEY || "";
  const allJobs: RawJob[] = [];

  try {
    const params: Record<string, unknown> = { page: 0, descended: true };
    if (apiKey) params["api_key"] = apiKey;

    const response = await axios.get<{ results: Array<Record<string, unknown>> }>(
      "https://www.themuse.com/api/public/jobs",
      { params, timeout: 15000, headers: { "User-Agent": "JobHunter/1.0" } }
    );

    for (const job of (response.data?.results ?? [])) {
      const description = job["contents"]
        ? String(job["contents"]).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
        : "";
      const locations  = job["locations"] as Array<{ name?: string }> | undefined;
      const locationName = locations?.[0]?.name || "Remote";
      const tags = job["tags"] as Array<{ name?: string }> | undefined;
      const isRemote = locationName.toLowerCase().includes("remote") ||
        tags?.some((t) => t.name?.toLowerCase().includes("remote")) === true;

      const refs     = job["refs"]    as Record<string, string> | undefined;
      const company  = job["company"] as Record<string, unknown> | undefined;
      const levels   = job["levels"]  as Array<{ name?: string }> | undefined;

      allJobs.push({
        source: "themuse", sourceJobId: String(job["id"]),
        sourceUrl:   refs?.["landing_page"]  || "",
        title:       (job["name"] as string) || "Untitled",
        company:     (company?.["name"] as string) || "Unknown",
        companyLogo: "",
        description: description.slice(0, 3000),
        location:    locationName,
        type:        mapLevel(levels?.[0]?.name),
        workMode:    isRemote ? "Remote" : "Onsite",
        skills:      tags?.map((t) => t.name).filter((n): n is string => !!n) || [],
        datePosted:  job["publication_date"] ? new Date(job["publication_date"] as string) : new Date(),
      });
    }
  } catch (err) { console.error("The Muse fetch error:", (err as Error).message); }

  return allJobs;
};

const mapLevel = (level?: string): string => {
  if (!level) return "Full-time";
  const l = level.toLowerCase();
  if (l.includes("intern"))   return "Internship";
  if (l.includes("contract")) return "Freelance";
  return "Full-time";
};
