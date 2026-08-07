import React from "react";

// Circular score ring
function ScoreRing({ score }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;

  const color =
    score >= 75 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626";

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="90" height="90" viewBox="0 0 90 90">
        {/* Background ring */}
        <circle
          cx="45" cy="45" r={radius}
          fill="none" stroke="#e5e7eb" strokeWidth="8"
        />
        {/* Score ring */}
        <circle
          cx="45" cy="45" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeDashoffset={circumference * 0.25}
          transform="rotate(-90 45 45)"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
        <text
          x="45" y="48"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="18"
          fontWeight="700"
          fill={color}
        >
          {score}%
        </text>
      </svg>
      <p className="text-xs text-gray-500 -mt-1">Match Score</p>
    </div>
  );
}

// Horizontal bar for breakdown
function BreakdownBar({ label, value }) {
  const color =
    value >= 75 ? "bg-green-500" : value >= 50 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-20 text-gray-500 capitalize">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%`, transition: "width 0.5s ease" }}
        />
      </div>
      <span className="w-7 text-right text-gray-600 font-medium">{value}</span>
    </div>
  );
}

function MatchScoreCard({ matchData, loading }) {
  if (loading) {
    return (
      <div className="border rounded-2xl p-4 bg-gray-50 animate-pulse flex items-center justify-center h-32">
        <div className="text-sm text-gray-400 flex items-center gap-2">
          <i className="fa-solid fa-circle-notch fa-spin"></i>
          Analyzing your profile with AI...
        </div>
      </div>
    );
  }

  if (!matchData) return null;

  const {
    overallScore,
    breakdown,
    matchedSkills,
    missingSkills,
    strengths,
    improvements,
    verdict,
  } = matchData;

  const verdictColor =
    verdict === "Excellent Match" ? "text-green-600 bg-green-50" :
    verdict === "Good Match"      ? "text-blue-600 bg-blue-50"   :
    verdict === "Moderate Match"  ? "text-yellow-600 bg-yellow-50" :
                                    "text-red-600 bg-red-50";

  return (
    <div className="border rounded-2xl p-5 bg-white shadow-sm flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-base">AI Match Analysis</p>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${verdictColor}`}>
            {verdict}
          </span>
        </div>
        <ScoreRing score={overallScore} />
      </div>

      {/* Breakdown bars */}
      {breakdown && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-gray-700 mb-1">Score Breakdown</p>
          {Object.entries(breakdown).map(([key, val]) => (
            <BreakdownBar key={key} label={key} value={val} />
          ))}
        </div>
      )}

      {/* Matched & Missing Skills */}
      <div className="grid grid-cols-2 gap-3">
        {matchedSkills?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-green-700 mb-1.5">
              <i className="fa-solid fa-check mr-1"></i>Matched Skills
            </p>
            <div className="flex flex-wrap gap-1">
              {matchedSkills.slice(0, 6).map((s, i) => (
                <span key={i} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
        {missingSkills?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-red-600 mb-1.5">
              <i className="fa-solid fa-xmark mr-1"></i>Missing Skills
            </p>
            <div className="flex flex-wrap gap-1">
              {missingSkills.slice(0, 6).map((s, i) => (
                <span key={i} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Strengths */}
      {strengths?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-700 mb-1.5">
            <i className="fa-solid fa-star mr-1 text-yellow-500"></i>Your Strengths
          </p>
          <ul className="flex flex-col gap-1">
            {strengths.map((s, i) => (
              <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                <span className="text-green-500 mt-0.5">•</span>{s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {improvements?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-700 mb-1.5">
            <i className="fa-solid fa-lightbulb mr-1 text-blue-500"></i>How to Improve
          </p>
          <ul className="flex flex-col gap-1">
            {improvements.map((s, i) => (
              <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                <span className="text-blue-400 mt-0.5">→</span>{s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default MatchScoreCard;
