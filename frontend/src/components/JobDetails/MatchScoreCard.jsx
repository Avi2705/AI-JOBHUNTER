import React from "react";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { TrendingUp } from "../ui/Icons";

const VERDICT_STYLES = {
  "Excellent Match": "from-[#F59E0B] to-[#D97706]",
  "Good Match":      "from-[#F59E0B] to-[#D97706]",
  "Moderate Match":  "from-[#F59E0B] to-[#D97706]",
  "Weak Match":      "from-[#F59E0B] to-[#D97706]",
};

function ScoreRing({ score, size = 80 }) {
  const r   = (size / 2) - 7;
  const c   = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, score));
  const col = "#F59E0B";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${pct}% match`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="7" />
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
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-28 text-white/70 shrink-0 capitalize">{label}</span>
      <div className="flex-1 h-2 bg-[#0F172A] rounded-full overflow-hidden border border-white/10">
        <div
          className="h-full rounded-full bg-[#F59E0B] transition-all duration-700"
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="w-8 text-right font-bold text-[#F59E0B]">{score}</span>
    </div>
  );
}

export default function MatchScoreCard({ matchData, loading }) {
  if (loading) {
    return (
      <div className="bg-[#1E293B] border border-white/12 rounded-2xl p-5 animate-pulse space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-[#0F172A]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-[#0F172A] rounded w-1/2" />
            <div className="h-3 bg-[#0F172A] rounded w-1/3" />
          </div>
        </div>
        {[1,2,3,4].map(i => <div key={i} className="h-3 bg-[#0F172A] rounded" />)}
      </div>
    );
  }

  if (!matchData) return null;

  const {
    overallScore, breakdown, matchedSkills = [],
    missingSkills = [], strengths = [], improvements = [], verdict,
  } = matchData;

  return (
    <div className="bg-[#1E293B] border border-white/12 rounded-2xl overflow-hidden shadow-xl text-white">
      {/* Header */}
      <div className="bg-[#0F172A] border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-white">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles size={13} className="text-[#F59E0B]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">AI Job Match</span>
            </div>
            <p className="text-xl font-display font-bold text-white">{verdict}</p>
          </div>
          <ScoreRing score={overallScore} size={76} />
        </div>
      </div>

      <div className="p-5 space-y-5 bg-[#1E293B]">
        {/* Breakdown bars */}
        {breakdown && (
          <div>
            <p className="text-xs font-bold text-white/80 uppercase tracking-wider mb-3">Score Breakdown</p>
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
                <CheckCircle2 size={14} className="text-[#F59E0B]" />
                <p className="text-xs font-bold text-[#F59E0B]">Matched Skills</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.map((s, i) => (
                  <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {missingSkills.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <AlertCircle size={14} className="text-white/60" />
                <p className="text-xs font-bold text-white/80">Skills to Add</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {missingSkills.map((s, i) => (
                  <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#0F172A] text-white border border-white/15">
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
              <TrendingUp size={14} className="text-[#F59E0B]" />
              <p className="text-xs font-bold text-white">Why You Match</p>
            </div>
            <ul className="space-y-1.5">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-white/80">
                  <span className="text-[#F59E0B] mt-0.5 shrink-0">✓</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements */}
        {improvements.length > 0 && (
          <div className="bg-[#0F172A] border border-white/10 rounded-xl p-3">
            <p className="text-xs font-bold text-[#F59E0B] mb-2">How to Improve</p>
            <ul className="space-y-1.5">
              {improvements.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-white/80">
                  <span className="text-[#F59E0B] mt-0.5 shrink-0">→</span>{s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
