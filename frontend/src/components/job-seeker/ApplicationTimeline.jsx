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
        <div className="hidden sm:block absolute top-1/2 left-4 right-4 h-0.5 bg-white/10 -translate-y-1/2 z-0" />
        <div
          className="hidden sm:block absolute top-1/2 left-4 h-0.5 bg-[#F59E0B] -translate-y-1/2 z-0 transition-all duration-500"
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
                    ? "bg-[#F59E0B] border-[#F59E0B] text-[#0F172A] shadow-lg scale-110 font-bold"
                    : isDone
                    ? "bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]"
                    : "bg-[#0F172A] border-white/20 text-white/50"
                }`}
              >
                <Icon size={16} />
              </div>

              {/* Step Label */}
              <div className="text-left sm:text-center">
                <p
                  className={`text-xs font-semibold ${
                    isCurrent || isDone
                      ? "text-[#F59E0B]"
                      : "text-white/60"
                  }`}
                >
                  {stage.label}
                </p>
                {isCurrent && (
                  <span className="text-[10px] text-[#F59E0B]/80 font-medium block sm:inline">
                    (Current Status)
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {dateApplied && (
        <p className="text-[11px] text-white/60 text-right mt-4">
          Applied on: {new Date(dateApplied).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      )}
    </div>
  );
}
