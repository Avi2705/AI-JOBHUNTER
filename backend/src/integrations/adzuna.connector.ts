import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";

const INDIAN_SEARCHES = [
  { where: "Bangalore",  keywords: "software developer"   },
  { where: "Bangalore",  keywords: "backend developer"    },
  { where: "Bangalore",  keywords: "frontend developer"   },
  { where: "Chennai",    keywords: "software developer"   },
  { where: "Chennai",    keywords: "web developer"        },
  { where: "Hyderabad",  keywords: "software engineer"    },
  { where: "Hyderabad",  keywords: "full stack developer" },
  { where: "Noida",      keywords: "software developer"   },
  { where: "Noida",      keywords: "react developer"      },
  { where: "Mumbai",     keywords: "software engineer"    },
  { where: "Mumbai",     keywords: "node developer"       },
  { where: "Kolkata",    keywords: "software developer"   },
  { where: "Pune",       keywords: "software developer"   },
  { where: "Delhi",      keywords: "software engineer"    },
  { where: "Kochi",      keywords: "software developer"   },
  { where: "India",      keywords: "remote software developer" },
];

export const fetchAdzunaJobs = async (): Promise<RawJob[]> => {
  const appId  = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) { console.warn("⚠️  Adzuna: API keys not set — skipping."); return []; }

  const allJobs: RawJob[] = [];
  const seenIds = new Set<string>();

  for (const search of INDIAN_SEARCHES) {
    try {
      const response = await axios.get<{ results: Array<Record<string, unknown>> }>(
        "https://api.adzuna.com/v1/api/jobs/in/search/1",
        {
          params: { app_id: appId, app_key: appKey, results_per_page: 20,
                    what: search.keywords, where: search.where, sort_by: "date" },
          timeout: 15000,
        }
      );

      for (const job of (response.data?.results ?? [])) {
        const id = String(job["id"]);
        if (seenIds.has(id)) continue;
        seenIds.add(id);

        const company = job["company"] as Record<string, string> | undefined;
        const location = job["location"] as Record<string, string> | undefined;
        const category = job["category"] as Record<string, string> | undefined;

        allJobs.push({
          source: "adzuna", sourceJobId: id,
          sourceUrl:   (job["redirect_url"] as string) || "",
          title:       (job["title"]        as string) || "Untitled",
          company:     company?.["display_name"]  || "Unknown",
          companyLogo: "",
          description: (job["description"]  as string) || "",
          location:    location?.["display_name"] || search.where,
          type:        mapCategory(category?.["label"]),
          workMode:    detectWorkMode(
            (job["title"] as string) || "",
            (job["description"] as string) || ""
          ),
          salaryRange: {
            from:     Math.round((job["salary_min"] as number) || 0),
            to:       Math.round((job["salary_max"] as number) || 0),
            currency: "INR",
          },
          skills:    extractSkills(
            ((job["title"] as string) || "") + " " + ((job["description"] as string) || "")
          ),
          datePosted: job["created"] ? new Date(job["created"] as string) : new Date(),
        });
      }
      await sleep(300);
    } catch (err) {
      console.warn(`Adzuna skip (${search.where}): ${(err as Error).message}`);
    }
  }
  return allJobs;
};

const mapCategory = (label?: string): string => {
  if (!label) return "Full-time";
  const l = label.toLowerCase();
  if (l.includes("part"))     return "Part-time";
  if (l.includes("intern"))   return "Internship";
  if (l.includes("contract") || l.includes("freelance")) return "Freelance";
  return "Full-time";
};

const detectWorkMode = (title: string, desc: string): string => {
  const text = (title + " " + desc).toLowerCase();
  if (text.includes("remote") || text.includes("work from home") || text.includes("wfh")) return "Remote";
  if (text.includes("hybrid")) return "Hybrid";
  return "Onsite";
};

const SKILLS = [
  "JavaScript","TypeScript","React","Node.js","Python","Java","Angular","Vue",
  "MongoDB","PostgreSQL","MySQL","AWS","Docker","Kubernetes","Git","REST","GraphQL",
  "Redis","Spring","Django","Flask","Next.js","Express","C++","C#",".NET","PHP",
  "Ruby","Golang","Kotlin","Swift","Flutter","Android","iOS","DevOps","CI/CD","Linux",
];

const extractSkills = (text: string): string[] =>
  SKILLS.filter((s) => new RegExp("\\b" + s.replace(".", "\\.").replace("+", "\\+") + "\\b", "i").test(text));

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
