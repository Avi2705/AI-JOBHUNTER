import React from "react";

// ── Score ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score, size = 100 }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  const color =
    score >= 75 ? "#16a34a" :
    score >= 50 ? "#d97706" : "#dc2626";

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeDashoffset={circ * 0.25}
          style={{ transition: "stroke-dasharray 0.8s ease" }}
        />
        <text x={size/2} y={size/2 + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={color}>
          {score}
        </text>
      </svg>
      <p className="text-xs text-gray-400 -mt-1">/ 100</p>
    </div>
  );
}

// ── Section bar ───────────────────────────────────────────────────────────────
function SectionBar({ label, score }) {
  const color =
    score >= 75 ? "bg-green-500" :
    score >= 50 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-24 text-gray-500 capitalize">{label}</span>
      <div className="flex-1 h-2 bg-base-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
      <span className="w-8 text-right font-semibold text-gray-700">{score}</span>
    </div>
  );
}

// ── Verdict badge ─────────────────────────────────────────────────────────────
const VERDICT_STYLES = {
  Excellent: "bg-green-100 text-green-700",
  Good:      "bg-blue-100 text-blue-700",
  Average:   "bg-yellow-100 text-yellow-700",
  Poor:      "bg-red-100 text-red-600",
};

export default function ATSScoreCard({ data, loading, jobTitle }) {
  if (loading) {
    return (
      <div className="bg-white border border-base-200 rounded-2xl p-6 animate-pulse">
        <div className="flex gap-5 mb-4">
          <div className="w-24 h-24 bg-base-300 rounded-full" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="h-4 bg-base-300 rounded w-1/3" />
            <div className="h-3 bg-base-300 rounded w-1/2" />
            <div className="h-3 bg-base-300 rounded w-2/3" />
          </div>
        </div>
        <div className="space-y-2">
          {[1,2,3,4,5].map((i) => <div key={i} className="h-3 bg-base-300 rounded" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { overallScore, sections, matchedKeywords, missingKeywords, topStrengths, improvements, verdict, jobMatch } = data;
  const verdictStyle = VERDICT_STYLES[verdict] ?? "bg-gray-100 text-gray-600";

  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header band */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div className="text-white">
            <div className="flex items-center gap-2 mb-1">
              <i className="fa-solid fa-file-check text-white/80" />
              <span className="text-xs font-medium text-white/80">
                {jobTitle ? `ATS Score for "${jobTitle}"` : "General ATS Score"}
              </span>
            </div>
            <p className="text-2xl font-bold">Resume Analysis</p>
            <span className={`mt-2 inline-block text-xs font-semibold px-3 py-1 rounded-full ${verdictStyle}`}>
              {verdict}
            </span>
          </div>
          <ScoreRing score={overallScore} size={110} />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Job match banner */}
        {jobMatch && (
          <div className="bg-blue-50 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-blue-700">Job Match Score</p>
              <p className="text-xs text-blue-500 mt-0.5">{jobMatch.jobTitle}</p>
            </div>
            <div className="text-3xl font-bold text-blue-700">{jobMatch.matchScore}%</div>
          </div>
        )}

        {/* Section scores */}
        {sections && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">Score Breakdown</p>
            <div className="flex flex-col gap-2.5">
              {Object.entries(sections).map(([key, val]) => (
                <div key={key}>
                  <SectionBar label={key} score={val.score} />
                  {val.feedback && (
                    <p className="text-xs text-gray-400 mt-1 ml-[108px] leading-relaxed">{val.feedback}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Keywords */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matchedKeywords?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-green-700 mb-2">
                <i className="fa-solid fa-check mr-1" />Matched Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedKeywords.slice(0, 8).map((k, i) => (
                  <span key={i} className="badge badge-success badge-outline text-xs">{k}</span>
                ))}
              </div>
            </div>
          )}
          {missingKeywords?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-red-600 mb-2">
                <i className="fa-solid fa-xmark mr-1" />Missing Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missingKeywords.slice(0, 8).map((k, i) => (
                  <span key={i} className="badge badge-error badge-outline text-xs">{k}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Job match skills */}
        {jobMatch && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {jobMatch.matchedSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-green-700 mb-2">
                  <i className="fa-solid fa-check-circle mr-1" />Matched Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {jobMatch.matchedSkills.map((s, i) => (
                    <span key={i} className="badge badge-success text-xs">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {jobMatch.missingSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-600 mb-2">
                  <i className="fa-solid fa-exclamation-circle mr-1" />Missing Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {jobMatch.missingSkills.map((s, i) => (
                    <span key={i} className="badge badge-error text-xs">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Strengths + Improvements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {topStrengths?.length > 0 && (
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-green-700 mb-2">
                <i className="fa-solid fa-star mr-1 text-yellow-500" />Top Strengths
              </p>
              <ul className="space-y-1.5">
                {topStrengths.map((s, i) => (
                  <li key={i} className="text-xs text-gray-700 flex gap-2">
                    <span className="text-green-500 mt-0.5 shrink-0">✓</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {improvements?.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-blue-700 mb-2">
                <i className="fa-solid fa-lightbulb mr-1" />Improvements
              </p>
              <ul className="space-y-1.5">
                {improvements.map((s, i) => (
                  <li key={i} className="text-xs text-gray-700 flex gap-2">
                    <span className="text-blue-400 mt-0.5 shrink-0">→</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Section suggestions */}
        {sections && Object.entries(sections).some(([, v]) => v.suggestions?.length) && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              <i className="fa-solid fa-wand-magic-sparkles mr-2 text-purple-500" />Action Items
            </p>
            <div className="space-y-3">
              {Object.entries(sections).map(([key, val]) =>
                val.suggestions?.length ? (
                  <div key={key}>
                    <p className="text-xs font-medium text-gray-500 capitalize mb-1">{key}</p>
                    <ul className="space-y-1">
                      {val.suggestions.map((s, i) => (
                        <li key={i} className="text-xs text-gray-600 flex gap-2">
                          <span className="text-purple-400 shrink-0">•</span>{s}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
