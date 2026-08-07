/**
 * External API services — third-party integrations that are NOT our backend.
 *
 * searchSkills      → curated local list + Datamuse fallback (free, no key)
 * searchCompanies   → Clearbit Autocomplete API (free, no key, CORS-enabled)
 * searchUniversities→ Hipolabs Universities API (free, no key, CORS-enabled)
 */
import axios from "axios";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface SkillSuggestion {
  id:   string;
  name: string;
}

export interface CompanySuggestion {
  name:   string;
  domain: string;
  logo:   string;
}

export interface UniversitySuggestion {
  name:             string;
  "alpha_two_code": string;
  "state-province": string | null;
  domains:          string[];
  "web_pages":      string[];
  country:          string;
}

// ── Exported service object ───────────────────────────────────────────────────
export const externalApiServices = {
  searchSkills,
  searchCompanies,
  searchUniversities,
};

// ── Skills ────────────────────────────────────────────────────────────────────
// Primary: curated local list (instant, 0 network requests)
// Fallback: Datamuse "means like" API (free, no key, CORS-enabled)

const COMMON_SKILLS: string[] = [
  // Languages
  "JavaScript","TypeScript","Python","Java","C","C++","C#","Go","Rust",
  "Swift","Kotlin","Ruby","PHP","R","Scala","Dart",
  // Frontend
  "React","Next.js","Vue.js","Angular","Svelte","HTML","CSS","Tailwind CSS",
  "SASS","Bootstrap","jQuery","Redux","Zustand","React Query","GraphQL","REST API",
  // Backend
  "Node.js","Express.js","Fastify","NestJS","Django","Flask","FastAPI",
  "Spring Boot","Laravel","Ruby on Rails","ASP.NET",
  // Databases
  "MongoDB","PostgreSQL","MySQL","SQLite","Redis","Cassandra","DynamoDB",
  "Firebase","Supabase","Prisma","Mongoose",
  // DevOps / Cloud
  "AWS","Azure","GCP","Docker","Kubernetes","CI/CD","Jenkins","GitHub Actions",
  "Terraform","Ansible","Linux","Nginx",
  // Tools
  "Git","GitHub","GitLab","Bitbucket","Jira","Figma","Postman","Webpack","Vite",
  // Data / AI
  "Machine Learning","Deep Learning","TensorFlow","PyTorch","Pandas","NumPy",
  "Scikit-learn","LangChain","OpenAI API","Data Analysis","Power BI","Tableau",
  "Apache Spark","Hadoop",
  // Mobile
  "React Native","Flutter","Android","iOS","Expo",
  // Domain
  "Agile","Scrum","Product Management","UI/UX Design","Communication",
  "Team Leadership","Problem Solving","Microservices","System Design",
  "SQL","NoSQL","SEO","Cybersecurity","Blockchain","Solidity",
];

async function searchSkills(query: string): Promise<SkillSuggestion[]> {
  if (!query.trim()) return [];

  const q = query.toLowerCase();
  const startsWith = COMMON_SKILLS.filter((s) => s.toLowerCase().startsWith(q));
  const includes   = COMMON_SKILLS.filter((s) =>
    !s.toLowerCase().startsWith(q) && s.toLowerCase().includes(q)
  );
  const localResults = [...startsWith, ...includes].slice(0, 8);

  if (localResults.length >= 3) {
    return localResults.map((name, i) => ({ id: String(i), name }));
  }

  // Fallback: Datamuse API
  try {
    const res = await axios.get<Array<{ word: string }>>(
      "https://api.datamuse.com/words",
      { params: { ml: query, max: 8 }, timeout: 3000 }
    );
    const apiResults: SkillSuggestion[] = (res.data ?? []).map((item, i) => ({
      id:   `ext-${i}`,
      name: item.word
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    }));

    const merged = localResults.map((name, i) => ({ id: String(i), name }));
    for (const r of apiResults) {
      if (!merged.some((m) => m.name.toLowerCase() === r.name.toLowerCase())) {
        merged.push(r);
      }
    }
    return merged.slice(0, 8);
  } catch {
    return localResults.map((name, i) => ({ id: String(i), name }));
  }
}

// ── Companies ─────────────────────────────────────────────────────────────────
// Clearbit Autocomplete API — free, no API key required, CORS-enabled
// Returns company name, domain, and logo URL

async function searchCompanies(query: string): Promise<CompanySuggestion[]> {
  if (!query.trim()) return [];
  try {
    const res = await axios.get<CompanySuggestion[]>(
      `https://autocomplete.clearbit.com/v1/companies/suggest`,
      { params: { query }, timeout: 5000 }
    );
    return res.data ?? [];
  } catch (error) {
    console.error("Company search failed:", (error as Error).message);
    return [];
  }
}

// ── Universities ──────────────────────────────────────────────────────────────
// Hipolabs Universities API — free, no API key required
// Returns university name, country, domain

async function searchUniversities(query: string): Promise<UniversitySuggestion[]> {
  if (!query.trim()) return [];
  try {
    const res = await axios.get<UniversitySuggestion[]>(
      `http://universities.hipolabs.com/search`,
      { params: { name: query }, timeout: 5000 }
    );
    return res.data ?? [];
  } catch (error) {
    console.error("University search failed:", (error as Error).message);
    return [];
  }
}
