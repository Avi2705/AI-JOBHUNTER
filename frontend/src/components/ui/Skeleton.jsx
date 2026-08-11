import React from "react";

// ── Generic shimmer skeleton line ─────────────────────────────────────────────
export function SkeletonLine({ w = "w-full", h = "h-4", className = "" }) {
  return (
    <div
      className={`${w} ${h} rounded-lg shimmer-bg ${className}`}
      role="presentation"
      aria-hidden="true"
    />
  );
}

// ── Job card skeleton ─────────────────────────────────────────────────────────
export function JobCardSkeleton() {
  return (
    <div
      className="bg-white border border-surface-200 rounded-2xl p-5 space-y-4"
      aria-hidden="true"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl shimmer-bg shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <SkeletonLine w="w-2/3" h="h-4" />
          <SkeletonLine w="w-1/3" h="h-3" />
        </div>
        <SkeletonLine w="w-16" h="h-3" />
      </div>
      <div className="flex gap-2">
        <SkeletonLine w="w-20" h="h-6" className="rounded-lg" />
        <SkeletonLine w="w-16" h="h-6" className="rounded-lg" />
        <SkeletonLine w="w-24" h="h-6" className="rounded-lg" />
      </div>
      <div className="flex gap-3">
        <SkeletonLine w="w-28" h="h-3" />
        <SkeletonLine w="w-24" h="h-3" />
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3].map((i) => (
          <SkeletonLine key={i} w="w-14" h="h-5" className="rounded-md" />
        ))}
      </div>
    </div>
  );
}

// ── Company card skeleton ─────────────────────────────────────────────────────
export function CompanyCardSkeleton() {
  return (
    <div
      className="bg-white border border-surface-200 rounded-2xl p-5 space-y-3"
      aria-hidden="true"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl shimmer-bg shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonLine w="w-1/2" h="h-4" />
          <SkeletonLine w="w-1/3" h="h-3" />
        </div>
      </div>
      <SkeletonLine w="w-full" h="h-3" />
      <SkeletonLine w="w-3/4" h="h-3" />
      <div className="flex gap-2 pt-1">
        <SkeletonLine w="w-20" h="h-7" className="rounded-xl" />
      </div>
    </div>
  );
}

// ── Profile skeleton ──────────────────────────────────────────────────────────
export function ProfileSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-full shimmer-bg shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonLine w="w-1/2" h="h-5" />
          <SkeletonLine w="w-1/3" h="h-4" />
          <SkeletonLine w="w-1/4" h="h-3" />
        </div>
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-2">
          <SkeletonLine w="w-1/4" h="h-4" />
          <SkeletonLine w="w-full" h="h-3" />
          <SkeletonLine w="w-5/6" h="h-3" />
        </div>
      ))}
    </div>
  );
}

// ── Job detail skeleton ───────────────────────────────────────────────────────
export function JobDetailSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="bg-white border border-surface-200 rounded-2xl p-6 space-y-4">
        <div className="flex gap-4">
          <div className="w-16 h-16 rounded-xl shimmer-bg shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonLine w="w-2/3" h="h-6" />
            <SkeletonLine w="w-1/3" h="h-4" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-xl shimmer-bg" />
          ))}
        </div>
        <div className="flex gap-3">
          <SkeletonLine w="w-32" h="h-11" className="rounded-xl" />
          <SkeletonLine w="w-24" h="h-11" className="rounded-xl" />
        </div>
      </div>
      <div className="bg-white border border-surface-200 rounded-2xl p-6 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <SkeletonLine key={i} w={i % 3 === 0 ? "w-4/5" : "w-full"} h="h-3" />
        ))}
      </div>
    </div>
  );
}
