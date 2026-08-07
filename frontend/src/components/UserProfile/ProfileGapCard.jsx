import React from "react";

const PRIORITY_STYLES = {
  High:   { badge: "badge-error",   icon: "fa-fire",        color: "text-red-500"    },
  Medium: { badge: "badge-warning", icon: "fa-arrow-up",    color: "text-yellow-600" },
  Low:    { badge: "badge-info",    icon: "fa-minus",       color: "text-blue-500"   },
};

export default function ProfileGapCard({ data, loading }) {
  if (loading) {
    return (
      <div className="bg-white border border-base-200 rounded-2xl p-6 animate-pulse space-y-4">
        <div className="h-5 bg-base-300 rounded w-1/3" />
        <div className="grid grid-cols-2 gap-3">
          {[1,2,3,4].map((i) => <div key={i} className="h-20 bg-base-300 rounded-xl" />)}
        </div>
        <div className="space-y-2">
          {[1,2,3].map((i) => <div key={i} className="h-14 bg-base-300 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const {
    currentLevel, recommendedRoles, missingSkills,
    strongSkills, careerPath, learningPlan, estimatedReadyInDays,
  } = data;

  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <i className="fa-solid fa-route text-white/80" />
              <span className="text-xs font-medium text-white/80">AI Career Analysis</span>
            </div>
            <p className="text-2xl font-bold">Profile Gap Report</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full">
                {currentLevel}
              </span>
              <span className="text-white/70 text-xs">
                <i className="fa-solid fa-calendar-check mr-1" />
                Ready in ~{estimatedReadyInDays} days
              </span>
            </div>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-chart-line text-white text-2xl" />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">

        {/* Recommended roles */}
        {recommendedRoles?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              <i className="fa-solid fa-bullseye mr-2 text-emerald-500" />Recommended Roles for You
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendedRoles.map((role, i) => (
                <div key={i} className={`rounded-xl border p-4 ${i === 0 ? "border-emerald-300 bg-emerald-50" : "border-base-200 bg-base-100"}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-800">{role.role}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      role.matchScore >= 75 ? "bg-green-100 text-green-700" :
                      role.matchScore >= 50 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-600"
                    }`}>
                      {role.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-1.5">{role.reason}</p>
                  <p className="text-xs font-medium text-emerald-600">
                    <i className="fa-solid fa-indian-rupee-sign mr-1" />{role.salaryRange}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Strong skills */}
        {strongSkills?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              <i className="fa-solid fa-star mr-2 text-yellow-500" />Your Strong Skills
            </p>
            <div className="flex flex-wrap gap-2">
              {strongSkills.map((s, i) => (
                <span key={i} className="badge badge-success text-xs">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Missing skills */}
        {missingSkills?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              <i className="fa-solid fa-triangle-exclamation mr-2 text-orange-500" />Skills to Learn
            </p>
            <div className="space-y-2">
              {missingSkills.map((gap, i) => {
                const ps = PRIORITY_STYLES[gap.priority] ?? PRIORITY_STYLES.Low;
                return (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-base-200 bg-base-100 hover:bg-white transition">
                    <div className={`w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0 border border-base-200`}>
                      <i className={`fa-solid ${ps.icon} text-sm ${ps.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-gray-800">{gap.skill}</p>
                        <span className={`badge ${ps.badge} badge-outline text-xs`}>{gap.priority}</span>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed">{gap.reason}</p>
                      {gap.resources?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {gap.resources.map((r, j) => (
                            <span key={j} className="text-xs bg-white border border-base-200 text-gray-500 px-2 py-0.5 rounded-full">
                              📚 {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Career path */}
        {careerPath?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              <i className="fa-solid fa-stairs mr-2 text-blue-500" />Your Career Path
            </p>
            <ol className="relative ml-4 border-l-2 border-base-200 space-y-4">
              {careerPath.map((step, i) => (
                <li key={i} className="ml-5 relative">
                  <div className="absolute -left-[30px] w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold
                    bg-white border-2 border-primary text-primary">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Learning plan */}
        {learningPlan && (
          <div className="bg-teal-50 rounded-xl p-4 border border-teal-200">
            <p className="text-xs font-semibold text-teal-700 mb-1">
              <i className="fa-solid fa-graduation-cap mr-1" />Personalised Learning Plan
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">{learningPlan}</p>
          </div>
        )}
      </div>
    </div>
  );
}
