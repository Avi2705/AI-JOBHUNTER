import React from "react";
import { CheckCircle2, Clock, Eye, Star, Award, XCircle } from "lucide-react";

export const DEFAULT_STAGES = [
  { key: "applied", label: "Applied", icon: Clock },
  { key: "viewed", label: "Application Viewed", icon: Eye },
  { key: "shortlisted", label: "Shortlisted", icon: Star },
  { key: "interview", label: "Interview", icon: CheckCircle2 },
  { key: "selected", label: "Selected", icon: Award },
];

export default function ApplicationTimeline({ status = "applied", dateApplied }) {
  const normStatus = (status || "applied").toLowerCase();

  const isRejected = normStatus === "rejected";

  const getStageIndex = () => {
    if (isRejected) return -1;
    switch (normStatus) {
      case "applied":
      case "submitted":
        return 0;
      case "viewed":
      case "under_review":
      case "reviewing":
        return 1;
      case "shortlisted":
      case "shortlisted":
        return 2;
      case "interview":
      case "interviewing":
      case "scheduled":
        return 3;
      case "selected":
      case "hired":
      case "accepted":
        return 4;
      default:
        return 0;
    }
  };

  const currentIdx = getStageIndex();

  if (isRejected) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 text-red-300 text-xs">
        <XCircle size={18} className="shrink-0 text-red-400" />
        <div>
          <span className="font-bold block">Application Status: Not Selected</span>
          <span className="text-surface-400">
            Thank you for applying. The employer decided to proceed with other candidates.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2">
      <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        {/* Connecting line for desktop */}
        <div className="hidden sm:block absolute top-1/2 left-4 right-4 h-0.5 bg-slate-800 -translate-y-1/2 z-0" />
        <div
          className="hidden sm:block absolute top-1/2 left-4 h-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${(currentIdx / (DEFAULT_STAGES.length - 1)) * 90}%` }}
        />

        {DEFAULT_STAGES.map((stage, idx) => {
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          const Icon = stage.icon;

          return (
            <div
              key={stage.key}
              className="relative z-10 flex sm:flex-col items-center gap-3 sm:gap-2"
            >
              {/* Step indicator circle */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCurrent
                    ? "bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/50 scale-110"
                    : isDone
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                    : "bg-slate-900 border-slate-800 text-surface-500"
                }`}
              >
                <Icon size={16} />
              </div>

              {/* Step Label */}
              <div className="text-left sm:text-center">
                <p
                  className={`text-xs font-semibold ${
                    isCurrent
                      ? "text-indigo-300"
                      : isDone
                      ? "text-emerald-400"
                      : "text-surface-500"
                  }`}
                >
                  {stage.label}
                </p>
                {isCurrent && (
                  <span className="text-[10px] text-indigo-400/80 font-medium block sm:inline">
                    (Current Status)
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {dateApplied && (
        <p className="text-[11px] text-surface-500 text-right mt-4">
          Applied on: {new Date(dateApplied).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      )}
    </div>
  );
}
