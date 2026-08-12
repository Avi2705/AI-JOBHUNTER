import React, { useState } from "react";
import { Briefcase, Edit3 } from "lucide-react";

function WorkExperienceCard({
  exp,
  setShowAddWorkExperience,
  setWorkExperienceFormData,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const companyName = typeof exp.company === "object"
    ? (exp.company?.name || exp.company?.companyName || "Company")
    : (exp.company || exp.companyName || "Company");

  const roleTitle = exp.role || exp.jobTitle || exp.title || "Role / Position";
  const isCurrent = Boolean(exp.currentlyWorking || exp.isCurrent || !exp.endDate);
  const startDate = exp.startDate ? String(exp.startDate).split("T")[0] : (exp.startMonth || null);
  const endDate   = isCurrent ? "Present" : (exp.endDate ? String(exp.endDate).split("T")[0] : (exp.endMonth || "Present"));

  const openEditForm = () => {
    setShowAddWorkExperience(true);
    setWorkExperienceFormData(exp);
  };

  return (
    <div className="border border-slate-200 p-4 bg-slate-50 text-[#0F172A] flex flex-col gap-3 rounded-xl shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center text-[#EA580C] shrink-0">
            <Briefcase size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-[#0F172A] text-sm">{roleTitle}</h4>
              {isCurrent && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C]">
                  Currently working here
                </span>
              )}
            </div>
            <p className="text-xs text-[#EA580C] font-bold mt-0.5">{companyName}</p>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {startDate || "—"} to {endDate}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openEditForm}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#EA580C] transition-colors shrink-0"
        >
          <Edit3 size={13} />
          Edit
        </button>
      </div>

      {exp.description && (
        <div className="text-xs text-[#334155] pt-2 border-t border-slate-200">
          <p className={`leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
            {exp.description}
          </p>
          {exp.description.length > 100 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[#EA580C] text-[11px] font-bold mt-1 hover:underline focus:outline-none"
            >
              {isExpanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default WorkExperienceCard;
