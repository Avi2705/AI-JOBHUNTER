import React from "react";
import MainJobSection from "../components/JobListing/MainJobSection";
import { Sparkles, Briefcase } from "lucide-react";

export default function JobListing() {
  return (
    <div className="min-h-screen pt-16 pb-10" style={{ background: "var(--bg-base)" }}>
      {/* Page header */}
      <div
        className="relative border-b border-white/7 py-8 px-4"
        style={{ background: "linear-gradient(180deg, var(--bg-card) 0%, transparent 100%)" }}
      >
        {/* Subtle orb */}
        <div
          className="absolute right-1/4 top-0 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(79,70,229,0.08) 0%, transparent 70%)" }}
        />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              {/* AI badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-bold uppercase tracking-wider mb-3">
                <Sparkles size={10} className="text-yellow-400" />
                AI Match Engine Active
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white leading-tight">
                Explore{" "}
                <span className="gradient-text">Verified Jobs</span>
              </h1>
              <p className="text-[#5a5a80] text-sm mt-1">
                Find engineering, design, marketing and product roles at top companies.
              </p>
            </div>

            {/* Live indicator */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/7 bg-white/3 shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-xs font-semibold text-[#a0a0c8]">Live job feed</span>
            </div>
          </div>
        </div>
      </div>

      <MainJobSection />
    </div>
  );
}
