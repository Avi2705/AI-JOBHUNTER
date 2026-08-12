import React from "react";

// ── Score ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score, size = 100 }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  const color = "#F59E0B";

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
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
      <p className="text-xs text-white/60 -mt-1">/ 100</p>
    </div>
  );
}

// ── Section bar ───────────────────────────────────────────────────────────────
function SectionBar({ label, score }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-24 text-white/70 capitalize">{label}</span>
      <div className="flex-1 h-2 bg-[#0F172A] rounded-full overflow-hidden border border-white/10">
        <div className="h-full rounded-full bg-[#F59E0B] transition-all duration-700" style={{ width: `${score}%` }} />
      </div>
      <span className="w-8 text-right font-semibold text-[#F59E0B]">{score}</span>
    </div>
  );
}

// ── Verdict badge ─────────────────────────────────────────────────────────────
const VERDICT_STYLES = {
  Excellent: "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40",
  Good:      "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40",
  Average:   "bg-white/10 text-white border border-white/20",
  Poor:      "bg-white/10 text-white border border-white/20",
};

export default function ATSScoreCard({ data, loading, jobTitle }) {
  if (loading) {
    return (
      <div className="bg-[#1E293B] border border-white/12 rounded-2xl p-6 animate-pulse">
        <div className="flex gap-5 mb-4">
          <div className="w-24 h-24 bg-[#0F172A] rounded-full" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="h-4 bg-[#0F172A] rounded w-1/3" />
            <div className="h-3 bg-[#0F172A] rounded w-1/2" />
            <div className="h-3 bg-[#0F172A] rounded w-2/3" />
          </div>
        </div>
        <div className="space-y-2">
          {[1,2,3,4,5].map((i) => <div key={i} className="h-3 bg-[#0F172A] rounded" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { overallScore, sections, matchedKeywords, missingKeywords, topStrengths, improvements, verdict, jobMatch } = data;
  const verdictStyle = VERDICT_STYLES[verdict] ?? "bg-white/10 text-white";

  return (
    <div className="bg-[#1E293B] border border-white/12 rounded-2xl shadow-md overflow-hidden text-white">
      {/* Header band */}
      <div className="bg-[#0F172A] border-b border-white/10 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div className="text-white">
            <div className="flex items-center gap-2 mb-1">
              <i className="fa-solid fa-file-check text-[#F59E0B]" />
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

      <div className="p-6 space-y-6 bg-[#1E293B]">
        {/* Job match banner */}
        {jobMatch && (
          <div className="bg-[#0F172A] border border-white/12 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#F59E0B]">Job Match Score</p>
              <p className="text-xs text-white/70 mt-0.5">{jobMatch.jobTitle}</p>
            </div>
            <div className="text-3xl font-bold text-[#F59E0B]">{jobMatch.matchScore}%</div>
          </div>
        )}

        {/* Section scores */}
        {sections && (
          <div>
            <p className="text-sm font-semibold text-white mb-3">Score Breakdown</p>
            <div className="flex flex-col gap-2.5">
              {Object.entries(sections).map(([key, val]) => (
                <div key={key}>
                  <SectionBar label={key} score={val.score} />
                  {val.feedback && (
                    <p className="text-xs text-white/60 mt-1 ml-[108px] leading-relaxed">{val.feedback}</p>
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
              <p className="text-xs font-semibold text-[#F59E0B] mb-2">
                <i className="fa-solid fa-check mr-1" />Matched Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedKeywords.slice(0, 8).map((k, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">{k}</span>
                ))}
              </div>
            </div>
          )}
          {missingKeywords?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-white/70 mb-2">
                <i className="fa-solid fa-xmark mr-1" />Missing Keywords
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missingKeywords.slice(0, 8).map((k, i) => (
                  <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#0F172A] text-white border border-white/15">{k}</span>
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
                <p className="text-xs font-semibold text-[#F59E0B] mb-2">
                  <i className="fa-solid fa-check-circle mr-1" />Matched Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {jobMatch.matchedSkills.map((s, i) => (
                    <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {jobMatch.missingSkills?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-white/70 mb-2">
                  <i className="fa-solid fa-exclamation-circle mr-1" />Missing Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {jobMatch.missingSkills.map((s, i) => (
                    <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#0F172A] text-white border border-white/15">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Strengths + Improvements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {topStrengths?.length > 0 && (
            <div className="bg-[#0F172A] border border-white/10 rounded-xl p-4">
              <p className="text-xs font-semibold text-[#F59E0B] mb-2">
                <i className="fa-solid fa-star mr-1 text-[#F59E0B]" />Top Strengths
              </p>
              <ul className="space-y-1.5">
                {topStrengths.map((s, i) => (
                  <li key={i} className="text-xs text-white/80 flex gap-2">
                    <span className="text-[#F59E0B] mt-0.5 shrink-0">✓</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {improvements?.length > 0 && (
            <div className="bg-[#0F172A] border border-white/10 rounded-xl p-4">
              <p className="text-xs font-semibold text-[#F59E0B] mb-2">
                <i className="fa-solid fa-lightbulb mr-1 text-[#F59E0B]" />Improvements
              </p>
              <ul className="space-y-1.5">
                {improvements.map((s, i) => (
                  <li key={i} className="text-xs text-white/80 flex gap-2">
                    <span className="text-[#F59E0B] mt-0.5 shrink-0">→</span>{s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Section suggestions */}
        {sections && Object.entries(sections).some(([, v]) => v.suggestions?.length) && (
          <div>
            <p className="text-sm font-semibold text-white mb-3">
              <i className="fa-solid fa-wand-magic-sparkles mr-2 text-[#F59E0B]" />Action Items
            </p>
            <div className="space-y-3">
              {Object.entries(sections).map(([key, val]) =>
                val.suggestions?.length ? (
                  <div key={key}>
                    <p className="text-xs font-medium text-white/60 capitalize mb-1">{key}</p>
                    <ul className="space-y-1">
                      {val.suggestions.map((s, i) => (
                        <li key={i} className="text-xs text-white/80 flex gap-2">
                          <span className="text-[#F59E0B] shrink-0">•</span>{s}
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
