import React from "react";

export function JobCardSkeleton() {
  return (
    <div
      className="rounded-2xl border border-white/8 p-5 flex flex-col gap-4 animate-pulse"
      style={{ background: "var(--bg-card-2)" }}
      aria-hidden="true"
    >
      {/* Header: avatar + title/company */}
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-4 rounded-md w-3/4"  style={{ background: "rgba(255,255,255,0.07)" }} />
          <div className="h-3 rounded-md w-1/2"  style={{ background: "rgba(255,255,255,0.05)" }} />
        </div>
      </div>
      {/* Meta row */}
      <div className="flex gap-3">
        <div className="h-3 rounded-md w-24" style={{ background: "rgba(255,255,255,0.05)" }} />
        <div className="h-3 rounded-md w-20" style={{ background: "rgba(255,255,255,0.05)" }} />
        <div className="h-3 rounded-md w-16" style={{ background: "rgba(255,255,255,0.05)" }} />
      </div>
      {/* Skills */}
      <div className="flex gap-2">
        <div className="h-5 rounded-full w-14" style={{ background: "rgba(255,255,255,0.05)" }} />
        <div className="h-5 rounded-full w-16" style={{ background: "rgba(255,255,255,0.05)" }} />
        <div className="h-5 rounded-full w-12" style={{ background: "rgba(255,255,255,0.05)" }} />
      </div>
      {/* Footer */}
      <div className="pt-3 border-t border-white/5 flex justify-between">
        <div className="h-3 rounded-md w-14" style={{ background: "rgba(255,255,255,0.04)" }} />
        <div className="h-3 rounded-md w-16" style={{ background: "rgba(255,255,255,0.06)" }} />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div
      className="rounded-2xl border border-white/8 p-6 animate-pulse space-y-6"
      style={{ background: "var(--bg-card-2)" }}
      aria-hidden="true"
    >
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl shrink-0" style={{ background: "rgba(255,255,255,0.07)" }} />
        <div className="space-y-2 flex-1">
          <div className="h-6 rounded-md w-1/3" style={{ background: "rgba(255,255,255,0.07)" }} />
          <div className="h-4 rounded-md w-1/4" style={{ background: "rgba(255,255,255,0.05)" }} />
        </div>
      </div>
      <div className="space-y-3 pt-4 border-t border-white/8">
        <div className="h-4 rounded-md w-full"  style={{ background: "rgba(255,255,255,0.05)" }} />
        <div className="h-4 rounded-md w-5/6"   style={{ background: "rgba(255,255,255,0.05)" }} />
      </div>
    </div>
  );
}
