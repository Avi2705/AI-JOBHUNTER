import React from "react";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { TrendingUp } from "../ui/Icons";

const VERDICT_STYLES = {
  "Excellent Match": "from-emerald-500 to-teal-500",
  "Good Match":      "from-brand-500 to-accent-500",
  "Moderate Match":  "from-amber-500 to-orange-500",
  "Weak Match":      "from-red-400 to-rose-500",
};

function ScoreRing({ score, size = 80 }) {
  const r   = (size / 2) - 7;
  const c   = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score));
  const col =
    pct >= 75 ? "#10b981" :
    pct >= 50 ? "#4f46e5" :
    pct >= 30 ? "#f59e0b" : "#ef4444";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${pct}% match`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e2e8f0" strokeWidth="7" />
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none" stroke={col} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={`${(pct/100)*c} ${c-(pct/100)*c}`}
        strokeDashoffset={c*0.25}
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
      <text x={size/2} y={size/2+5} textAnchor="middle" fontSize="15" fontWeight="800" fill={col}>
        {pct}%
      </text>
    </svg>
  );
}

function BreakdownBar({ label, score }) {
  const col =
    score >= 75 ? "bg-emerald-500" :
    score >= 50 ? "bg-brand-500" :
    score >= 30 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-28 text-surface-500 shrink-0 capitalize">{label}</span>
      <div className="flex-1 h-2 bg-surface-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${col} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="w-8 text-right font-bold text-surface-700">{score}</span>
    </div>
  );
}

export default function MatchScoreCard({ matchData, loading }) {
  if (loading) {
    return (
      <div className="bg-white border border-surface-200 rounded-2xl p-5 animate-pulse space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-surface-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-surface-200 rounded w-1/2" />
            <div className="h-3 bg-surface-200 rounded w-1/3" />
          </div>
        </div>
        {[1,2,3,4].map(i => <div key={i} className="h-3 bg-surface-200 rounded" />)}
      </div>
    );
  }

  if (!matchData) return null;

  const {
    overallScore, breakdown, matchedSkills = [],
    missingSkills = [], strengths = [], improvements = [], verdict,
  } = matchData;

  const gradientClass = VERDICT_STYLES[verdict] ?? "from-brand-500 to-accent-500";

  return (
    <div className="bg-white border border-surface-200 rounded-2xl overflow-hidden shadow-card">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientClass} px-5 py-4`}>
        <div className="flex items-center justify-between gap-4">
          <div className="text-white">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles size={13} className="text-yellow-200" />
              <span className="text-xs font-bold uppercase tracking-wider text-white/80">AI Job Match</span>
            </div>
            <p className="text-xl font-display font-bold">{verdict}</p>
          </div>
          <ScoreRing score={overallScore} size={76} />
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Breakdown bars */}
        {breakdown && (
          <div>
            <p className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">Score Breakdown</p>
            <div className="space-y-2.5">
              {Object.entries(breakdown).map(([k, v]) => (
                <BreakdownBar key={k} label={k} score={v} />
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matchedSkills.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <p className="text-xs font-bold text-emerald-700">Matched Skills</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.map((s, i) => (
                  <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {missingSkills.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <AlertCircle size={14} className="text-amber-500" />
                <p className="text-xs font-bold text-amber-700">Skills to Add</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {missingSkills.map((s, i) => (
                  <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Strengths */}
        {strengths.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp size={14} className="text-brand-500" />
              <p className="text-xs font-bold text-surface-700">Why You Match</p>
            </div>
            <ul className="space-y-1.5">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-surface-600">
                  <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements */}
        {improvements.length > 0 && (
          <div className="bg-brand-50 rounded-xl p-3">
            <p className="text-xs font-bold text-brand-700 mb-2">How to Improve</p>
            <ul className="space-y-1.5">
              {improvements.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-surface-700">
                  <span className="text-brand-500 mt-0.5 shrink-0">→</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
