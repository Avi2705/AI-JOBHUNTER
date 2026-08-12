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
    <div className="bg-[#1E293B] border border-white/12 rounded-2xl shadow-md overflow-hidden text-white">
      {/* Header */}
      <div className="bg-[#0F172A] border-b border-white/10 px-6 py-5 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <i className="fa-solid fa-route text-[#F59E0B]" />
              <span className="text-xs font-medium text-white/80">AI Career Analysis</span>
            </div>
            <p className="text-2xl font-bold">Profile Gap Report</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 text-xs font-semibold px-3 py-1 rounded-full">
                {currentLevel}
              </span>
              <span className="text-white/70 text-xs">
                <i className="fa-solid fa-calendar-check mr-1 text-[#F59E0B]" />
                Ready in ~{estimatedReadyInDays} days
              </span>
            </div>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[#0F172A] border border-white/15 flex items-center justify-center">
              <i className="fa-solid fa-chart-line text-[#F59E0B] text-2xl" />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 bg-[#1E293B]">

        {/* Recommended roles */}
        {recommendedRoles?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-white mb-3">
              <i className="fa-solid fa-bullseye mr-2 text-[#F59E0B]" />Recommended Roles for You
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recommendedRoles.map((role, i) => (
                <div key={i} className="rounded-xl border border-white/12 bg-[#0F172A] p-4 text-white">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-bold text-white">{role.role}</p>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0 bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                      {role.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-white/70 mb-1.5">{role.reason}</p>
                  <p className="text-xs font-semibold text-[#F59E0B]">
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
            <p className="text-sm font-semibold text-white mb-2">
              <i className="fa-solid fa-star mr-2 text-[#F59E0B]" />Your Strong Skills
            </p>
            <div className="flex flex-wrap gap-2">
              {strongSkills.map((s, i) => (
                <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Missing skills */}
        {missingSkills?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-white mb-3">
              <i className="fa-solid fa-triangle-exclamation mr-2 text-[#F59E0B]" />Skills to Learn
            </p>
            <div className="space-y-2">
              {missingSkills.map((gap, i) => {
                return (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-white/12 bg-[#0F172A] text-white">
                    <div className="w-8 h-8 rounded-lg bg-[#1E293B] flex items-center justify-center shrink-0 border border-white/10">
                      <i className="fa-solid fa-arrow-up text-sm text-[#F59E0B]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-white">{gap.skill}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white">{gap.priority}</span>
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">{gap.reason}</p>
                      {gap.resources?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {gap.resources.map((r, j) => (
                            <span key={j} className="text-xs bg-[#1E293B] border border-white/10 text-white/80 px-2 py-0.5 rounded-full">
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
            <p className="text-sm font-semibold text-white mb-3">
              <i className="fa-solid fa-stairs mr-2 text-[#F59E0B]" />Your Career Path
            </p>
            <ol className="relative ml-4 border-l-2 border-white/15 space-y-4">
              {careerPath.map((step, i) => (
                <li key={i} className="ml-5 relative">
                  <div className="absolute -left-[30px] w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold
                    bg-[#0F172A] border-2 border-[#F59E0B] text-[#F59E0B]">
                    {i + 1}
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Learning plan */}
        {learningPlan && (
          <div className="bg-[#0F172A] rounded-xl p-4 border border-white/12">
            <p className="text-xs font-bold text-[#F59E0B] mb-1">
              <i className="fa-solid fa-graduation-cap mr-1" />Personalised Learning Plan
            </p>
            <p className="text-sm text-white/85 leading-relaxed">{learningPlan}</p>
          </div>
        )}
      </div>
    </div>
  );
}
