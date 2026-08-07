import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-3-flash-preview";

function getAI(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.startsWith("your_") || key === "") {
    throw new Error("GEMINI_API_KEY is not set.");
  }
  return new GoogleGenAI({ apiKey: key });
}

export interface MatchBreakdown {
  skills: number;
  experience: number;
  education: number;
  location: number;
}

export interface MatchScoreResult {
  overallScore: number;
  breakdown: MatchBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  improvements: string[];
  verdict: "Excellent Match" | "Good Match" | "Moderate Match" | "Weak Match";
}

interface Education {
  degree?: string;
  fieldOfStudy?: string;
  institution?: string;
}

interface WorkExperience {
  jobTitle?: string;
  company?: { name?: string };
}

interface UserProfile {
  name?: string;
  yearsOfExperience?: number;
  skills?: string[];
  education?: Education[];
  workExperience?: WorkExperience[];
  bio?: string;
  location?: string;
  address?: { city?: string };
}

interface JobData {
  title: string;
  location: string;
  type: string;
  workMode: string;
  experience?: number;
  skills?: string[];
  requirements?: string[];
  description?: string;
  company?: string;
  employer?: { userProfile?: { companyName?: string } };
}

export const generateMatchScore = async (
  userProfile: UserProfile,
  job: JobData
): Promise<MatchScoreResult | null> => {
  const prompt = `
You are an expert technical recruiter and career coach.

Analyze the compatibility between this candidate's profile and the job listing below.

CANDIDATE PROFILE:
- Name: ${userProfile.name ?? "Not provided"}
- Years of Experience: ${userProfile.yearsOfExperience ?? 0}
- Skills: ${(userProfile.skills ?? []).join(", ") || "None listed"}
- Education: ${formatEducation(userProfile.education)}
- Work Experience: ${formatWorkExperience(userProfile.workExperience)}
- Bio: ${userProfile.bio ?? "Not provided"}
- Location: ${userProfile.location ?? userProfile.address?.city ?? "Not specified"}

JOB LISTING:
- Title: ${job.title}
- Company: ${job.employer?.userProfile?.companyName ?? job.company ?? "Unknown"}
- Location: ${job.location}
- Type: ${job.type}
- Work Mode: ${job.workMode}
- Required Experience: ${job.experience ?? 0} years
- Skills Required: ${(job.skills ?? []).join(", ") || "Not specified"}
- Requirements: ${(job.requirements ?? []).slice(0, 5).join("; ") || "Not specified"}
- Description Summary: ${(job.description ?? "").replace(/<[^>]*>/g, " ").slice(0, 500)}

Respond with ONLY a valid JSON object in this exact format (no markdown, no explanation):
{
  "overallScore": <number 0-100>,
  "breakdown": {
    "skills": <number 0-100>,
    "experience": <number 0-100>,
    "education": <number 0-100>,
    "location": <number 0-100>
  },
  "matchedSkills": [<list of skills candidate has that match the job>],
  "missingSkills": [<list of skills the candidate is missing>],
  "strengths": [<2-3 short strength sentences>],
  "improvements": [<2-3 short actionable improvement suggestions>],
  "verdict": "<one of: Excellent Match | Good Match | Moderate Match | Weak Match>"
}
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

    return JSON.parse(cleaned) as MatchScoreResult;
  } catch (error) {
    const msg = (error as Error).message;
    console.error("[MATCH_SCORE_ERROR]", msg);
    return null;
  }
};

const formatEducation = (education?: Education[]): string => {
  if (!education?.length) return "Not provided";
  return education
    .slice(0, 2)
    .map((e) => `${e.degree ?? ""} in ${e.fieldOfStudy ?? ""} from ${e.institution ?? ""}`)
    .join("; ");
};

const formatWorkExperience = (workExperience?: WorkExperience[]): string => {
  if (!workExperience?.length) return "No work experience listed";
  return workExperience
    .slice(0, 3)
    .map((w) => `${w.jobTitle ?? ""} at ${w.company?.name ?? ""}`)
    .join("; ");
};
