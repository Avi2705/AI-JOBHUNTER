import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function generateJobDescription(jobDetails) {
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
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("[GEMINI_ERROR]", error);
    return null;
  }
}

export { generateJobDescription };