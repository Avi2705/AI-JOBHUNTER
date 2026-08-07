export type ObjectId = string;

export interface DialogState {
  isOpen:     boolean;
  title:      string;
  message:    string;
  buttonText: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

// ── Match Score (Job-to-Profile) ──────────────────────────────────────────────
export interface MatchBreakdown {
  skills:     number;
  experience: number;
  education:  number;
  location:   number;
}

export interface MatchScoreResult {
  overallScore:   number;
  breakdown:      MatchBreakdown;
  matchedSkills:  string[];
  missingSkills:  string[];
  strengths:      string[];
  improvements:   string[];
  verdict: "Excellent Match" | "Good Match" | "Moderate Match" | "Weak Match";
}
