import React from "react";
import MainJobSection from "../components/JobListing/MainJobSection";
import { Sparkles, Briefcase } from "lucide-react";

export default function JobListing() {
  return (
    <div className="min-h-screen pt-16 pb-10 bg-[#FFFFFF]">
      {/* Page header */}
      <div className="relative border-b border-slate-200 py-8 px-4 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              {/* AI badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] text-[11px] font-bold uppercase tracking-wider mb-3">
                <Sparkles size={10} className="text-[#EA580C]" />
                AI Match Engine Active
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] leading-tight">
                Explore{" "}
                <span className="text-[#EA580C]">Verified Jobs</span>
              </h1>
              <p className="text-[#334155] text-sm mt-1">
                Find engineering, design, marketing and product roles at top companies.
              </p>
            </div>

            {/* Live indicator */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white shrink-0 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
              </span>
              <span className="text-xs font-bold text-[#0F172A]">Live job feed</span>
            </div>
          </div>
        </div>
      </div>

      <MainJobSection />
    </div>
  );
}
