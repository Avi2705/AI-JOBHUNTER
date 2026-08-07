// ── ATS Resume Score ──────────────────────────────────────────────────────────
export interface ATSSection {
  score: number;       // 0-100
  feedback: string;
  suggestions: string[];
}

export interface ATSScoreResult {
  overallScore: number;
  sections: {
    formatting:    ATSSection;
    keywords:      ATSSection;
    experience:    ATSSection;
    skills:        ATSSection;
    education:     ATSSection;
  };
  matchedKeywords:  string[];
  missingKeywords:  string[];
  topStrengths:     string[];
  improvements:     string[];
  verdict: "Excellent" | "Good" | "Average" | "Poor";
  // Only present when scored against a specific job
  jobMatch?: {
    jobTitle:       string;
    matchScore:     number;
    missingSkills:  string[];
    matchedSkills:  string[];
  };
}

// ── Profile Gap Analysis ──────────────────────────────────────────────────────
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
