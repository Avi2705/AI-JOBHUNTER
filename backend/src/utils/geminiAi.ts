import { GoogleGenAI } from "@google/genai";

// ── Lazy init — do NOT construct at module level ──────────────────────────────
// The module is imported before dotenv.config() runs in index.ts,
// so process.env.GEMINI_API_KEY is undefined at load time.
// Constructing inside the function guarantees the env var is available.
function getAI(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key.startsWith("your_") || key === "") {
    throw new Error(
      "GEMINI_API_KEY is not set. Get a free key at: https://aistudio.google.com/app/apikey"
    );
  }
  return new GoogleGenAI({ apiKey: key });
}

const MODEL = "gemini-3-flash-preview";

export async function generateJobDescription(
  jobDetails: Record<string, unknown>
): Promise<string | null> {
  const prompt = `Generate a detailed job description for the following role using the provided data. The response should be in HTML format (Do not use any other tag except h2, p, ul, li, u, strong, b and i. Do not generate doctype, html, head, title or body tags.)

Job Details:
${JSON.stringify(jobDetails, null, 2)}

---

Job Title:
Provide an engaging job title.

Company Overview:
Provide a comprehensive introduction to the company.

Job Summary:
Describe the purpose of the role.

Responsibilities and Duties:
- List detailed responsibilities.

Qualifications and Skills:
- Required skills
- Experience
- Education

Compensation and Benefits:
Provide salary and benefits.

Company Culture Description:
Describe the company culture.

Growth and Development Opportunities:
Explain career growth opportunities.

Important Instructions:
- Use simple language.
- Be ATS friendly.
- Use bullet points.
- Use inclusive language.
- Return ONLY HTML.
`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });
    const text = response.text ?? null;
    if (!text) {
      console.error("[GEMINI_ERROR] Empty response from Gemini API");
      return null;
    }
    return text
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
  } catch (error) {
    const msg = (error as Error).message;
    console.error("[GEMINI_ERROR]", msg);
    return null;
  }
}
