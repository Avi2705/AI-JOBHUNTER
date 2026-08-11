import axios from "axios";
import type { RawJob } from "./remoteok.connector.js";

export const fetchWeWorkRemotelyJobs = async (): Promise<RawJob[]> => {
  const response = await axios.get<string>(
    "https://weworkremotely.com/remote-jobs.rss",
    { headers: { "User-Agent": "JobHunter/1.0 (job aggregator)" }, timeout: 15000 }
  );
  return parseRSSFeed(response.data);
};

const parseRSSFeed = (xml: string): RawJob[] => {
  const jobs: RawJob[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const item   = match[1];
    const title  = extractTag(item, "title");
    const link   = extractTag(item, "link");
    const pubDate = extractTag(item, "pubDate");
    const description = extractCDATA(item, "description") || extractTag(item, "description");
    const guid   = extractTag(item, "guid");

    const titleParts = title ? title.split(":") : [];
    const company    = titleParts.length > 1 ? titleParts[0].trim() : "Unknown";
    const jobTitle   = titleParts.length > 1 ? titleParts.slice(1).join(":").trim() : title;

    if (!jobTitle || !link) continue;
    const sourceJobId = (guid || link).replace(/[^a-zA-Z0-9]/g, "").slice(-20);

    jobs.push({
      source: "weworkremotely", sourceJobId, sourceUrl: link,
      title: jobTitle, company, companyLogo: "",
      description: stripHtml(description || ""),
      location: "Remote", type: "Full-time", workMode: "Remote",
      skills: [], datePosted: pubDate ? new Date(pubDate) : new Date(),
    });
  }
  return jobs;
};

const extractTag  = (xml: string, tag: string): string => {
  const m = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
  return m ? m[1].trim() : "";
};
const extractCDATA = (xml: string, tag: string): string => {
  const m = xml.match(new RegExp(`<${tag}>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`));
  return m ? m[1].trim() : "";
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
