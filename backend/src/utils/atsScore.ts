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

export interface ATSSection {
  score: number;
  feedback: string;
  suggestions: string[];
}

export interface ATSScoreResult {
  overallScore: number;
  sections: {
    formatting: ATSSection;
    keywords:   ATSSection;
    experience: ATSSection;
    skills:     ATSSection;
    education:  ATSSection;
  };
  matchedKeywords: string[];
  missingKeywords: string[];
  topStrengths:    string[];
  improvements:    string[];
  verdict: "Excellent" | "Good" | "Average" | "Poor";
  jobMatch?: {
    jobTitle:      string;
    matchScore:    number;
    missingSkills: string[];
    matchedSkills: string[];
  };
}

interface UserProfile {
  name?: string;
  skills?: string[];
  yearsOfExperience?: number;
  education?: Array<{ degree?: string; fieldOfStudy?: string; institution?: string }>;
  workExperience?: Array<{ jobTitle?: string; company?: { name?: string }; description?: string }>;
  bio?: string;
  certifications?: string[];
  languages?: string[];
  resume?: string;
}

interface JobData {
  title?: string;
  skills?: string[];
  requirements?: string[];
  description?: string;
  experience?: number;
  type?: string;
  workMode?: string;
}

export const scoreResumeGeneral = async (
  profile: UserProfile
): Promise<ATSScoreResult | null> => {
  const prompt = `
You are a professional ATS (Applicant Tracking System) expert and career coach.

Analyze the following candidate profile as if it were a resume submitted to ATS systems.
Score each section and provide specific, actionable feedback.

CANDIDATE PROFILE:
- Name: ${profile.name ?? "Not provided"}
- Years of Experience: ${profile.yearsOfExperience ?? 0}
- Skills: ${(profile.skills ?? []).join(", ") || "None listed"}
- Bio / Summary: ${profile.bio ?? "Not provided"}
- Education: ${formatEducation(profile.education)}
- Work Experience: ${formatWorkExperience(profile.workExperience)}
- Certifications: ${(profile.certifications ?? []).join(", ") || "None"}
- Languages: ${(profile.languages ?? []).join(", ") || "Not listed"}
- Resume URL present: ${profile.resume ? "Yes" : "No"}

Respond with ONLY a valid JSON object (no markdown, no explanation):
{
  "overallScore": <number 0-100>,
  "sections": {
    "formatting": { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "keywords":   { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "experience": { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "skills":     { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "education":  { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] }
  },
  "matchedKeywords": ["<kw1>"],
  "missingKeywords": ["<kw1>"],
  "topStrengths":    ["<s1>","<s2>","<s3>"],
  "improvements":    ["<i1>","<i2>","<i3>"],
  "verdict": "<Excellent | Good | Average | Poor>"
}
`.trim();
  return callGemini(prompt, "ATS_GENERAL");
};

export const scoreResumeForJob = async (
  profile: UserProfile,
  job: JobData
): Promise<ATSScoreResult | null> => {
  const prompt = `
You are a professional ATS expert and career coach.

Score the candidate's resume against this specific job listing.

CANDIDATE PROFILE:
- Name: ${profile.name ?? "Not provided"}
- Years of Experience: ${profile.yearsOfExperience ?? 0}
- Skills: ${(profile.skills ?? []).join(", ") || "None listed"}
- Bio: ${profile.bio ?? "Not provided"}
- Education: ${formatEducation(profile.education)}
- Work Experience: ${formatWorkExperience(profile.workExperience)}
- Certifications: ${(profile.certifications ?? []).join(", ") || "None"}

JOB LISTING:
- Title: ${job.title ?? "Not specified"}
- Required Skills: ${(job.skills ?? []).join(", ") || "Not specified"}
- Requirements: ${(job.requirements ?? []).slice(0, 6).join("; ") || "Not specified"}
- Required Experience: ${job.experience ?? 0} years
- Job Type: ${job.type ?? "Not specified"}
- Work Mode: ${job.workMode ?? "Not specified"}
- Description: ${(job.description ?? "").replace(/<[^>]*>/g, " ").slice(0, 600)}

Respond with ONLY a valid JSON object (no markdown, no explanation):
{
  "overallScore": <number 0-100>,
  "sections": {
    "formatting": { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "keywords":   { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "experience": { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "skills":     { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] },
    "education":  { "score": <0-100>, "feedback": "<text>", "suggestions": ["<s1>","<s2>"] }
  },
  "matchedKeywords": ["<kw1>"],
  "missingKeywords": ["<kw1>"],
  "topStrengths":    ["<s1>","<s2>"],
  "improvements":    ["<i1>","<i2>"],
  "verdict": "<Excellent | Good | Average | Poor>",
  "jobMatch": {
    "jobTitle":      "${job.title ?? ""}",
    "matchScore":    <number 0-100>,
    "matchedSkills": ["<skill1>"],
    "missingSkills": ["<skill1>"]
  }
}
`.trim();
  return callGemini(prompt, "ATS_JOB_SPECIFIC");
};

async function callGemini(prompt: string, tag: string): Promise<ATSScoreResult | null> {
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
    return JSON.parse(cleaned) as ATSScoreResult;
  } catch (error) {
    logger.error(`[${tag}_ERROR]`, { message: (error as Error).message });
    return null;
  }
}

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
