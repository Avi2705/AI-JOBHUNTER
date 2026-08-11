import { GoogleGenAI } from "@google/genai";
import { logger } from "./logger.js";

const MODEL = "gemini-3-flash-preview";

function getAI(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.startsWith("your_") || key === "") {
    throw new Error("GEMINI_API_KEY is not set.");
  }
  return new GoogleGenAI({ apiKey: key });
}

export interface RoleRecommendation {
  role:        string;
  matchScore:  number;
  reason:      string;
  salaryRange: string;
}

export interface SkillGap {
  skill:      string;
  priority:   "High" | "Medium" | "Low";
  reason:     string;
  resources?: string[];
}

export interface ProfileGapResult {
  currentLevel:         string;
  recommendedRoles:     RoleRecommendation[];
  missingSkills:        SkillGap[];
  strongSkills:         string[];
  careerPath:           string[];
  learningPlan:         string;
  estimatedReadyInDays: number;
}

interface UserProfile {
  name?: string;
  skills?: string[];
  yearsOfExperience?: number;
  education?: Array<{ degree?: string; fieldOfStudy?: string; institution?: string }>;
  workExperience?: Array<{ jobTitle?: string; company?: { name?: string }; description?: string }>;
  bio?: string;
  certifications?: string[];
  interests?: string[];
  jobPreferences?: Record<string, unknown>;
}

export const analyzeProfileGap = async (
  profile: UserProfile
): Promise<ProfileGapResult | null> => {
  const prompt = `
You are a senior career advisor specializing in the Indian tech and business job market.

Analyze this candidate's profile and provide a detailed career gap analysis.
Focus on the Indian job market (TCS, Infosys, Flipkart, Swiggy, Zomato, CRED, startups, MNCs).

CANDIDATE PROFILE:
- Name: ${profile.name ?? "Candidate"}
- Years of Experience: ${profile.yearsOfExperience ?? 0}
- Current Skills: ${(profile.skills ?? []).join(", ") || "None listed"}
- Education: ${formatEducation(profile.education)}
- Work Experience: ${formatWorkExperience(profile.workExperience)}
- Bio: ${profile.bio ?? "Not provided"}
- Certifications: ${(profile.certifications ?? []).join(", ") || "None"}
- Interests: ${(profile.interests ?? []).join(", ") || "Not listed"}

Respond with ONLY a valid JSON object (no markdown, no explanation):
{
  "currentLevel": "<Fresher | Junior | Mid-level | Senior | Lead | Principal>",
  "recommendedRoles": [
    { "role": "<title>", "matchScore": <0-100>, "reason": "<1-2 sentences>", "salaryRange": "<e.g. ₹4L–₹8L/yr>" }
  ],
  "missingSkills": [
    { "skill": "<name>", "priority": "<High|Medium|Low>", "reason": "<why>", "resources": ["<resource>"] }
  ],
  "strongSkills": ["<skill1>"],
  "careerPath": ["<step1>", "<step2>", "<step3>"],
  "learningPlan": "<2-3 sentences>",
  "estimatedReadyInDays": <30-365>
}

Rules: 3-5 roles, 4-8 skills (High first), 3-5 career path steps.
`.trim();

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const raw = (response.text ?? "").trim();
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    return JSON.parse(cleaned) as ProfileGapResult;
  } catch (error) {
    logger.error("[PROFILE_GAP_ERROR]", { message: (error as Error).message });
    return null;
  }
};

function formatEducation(
  education?: Array<{ degree?: string; fieldOfStudy?: string; institution?: string }>
): string {
  if (!education?.length) return "Not provided";
  return education.slice(0, 3)
    .map((e) => `${e.degree ?? ""} in ${e.fieldOfStudy ?? ""} at ${e.institution ?? ""}`)
    .join("; ");
}

function formatWorkExperience(
  work?: Array<{ jobTitle?: string; company?: { name?: string }; description?: string }>
): string {
  if (!work?.length) return "No work experience listed";
  return work.slice(0, 4)
    .map((w) => `${w.jobTitle ?? ""} at ${w.company?.name ?? ""}`)
    .join("; ");
}
