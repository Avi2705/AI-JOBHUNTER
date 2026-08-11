import React from "react";

const PRESET = {
  // Job types
  "Full-time":  "bg-blue-50 text-blue-700 border-blue-200",
  "Part-time":  "bg-amber-50 text-amber-700 border-amber-200",
  "Internship": "bg-violet-50 text-violet-700 border-violet-200",
  "Freelance":  "bg-green-50 text-green-700 border-green-200",
  "Contract":   "bg-orange-50 text-orange-700 border-orange-200",
  // Work modes
  "Remote":     "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Hybrid":     "bg-sky-50 text-sky-700 border-sky-200",
  "Onsite":     "bg-surface-100 text-surface-600 border-surface-200",
  // Sources
  "External":   "bg-sky-50 text-sky-700 border-sky-200",
  "Direct":     "bg-green-50 text-green-700 border-green-200",
  // States
  "new":        "bg-brand-50 text-brand-700 border-brand-200",
  "ai":         "bg-gradient-to-r from-brand-500 to-accent-500 text-white border-0",
};

/**
 * Badge — small labelled chip.
 *
 * Props:
 *   label:   text to display
 *   preset:  one of the PRESET keys for automatic colour
 *   variant: "outline" (default) | "solid"
 *   className: extra classes
 */
export default function Badge(props = {}) {
  const { label, preset, className = "" } = props;
  const presetClass = PRESET[preset ?? label] ?? "bg-surface-100 text-surface-600 border-surface-200";
  return (
    <span
      className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-md border ${presetClass} ${className}`}
    >
      {label}
    </span>
  );
}

export function SkillBadge({ skill, matched = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md border transition-colors ${
        matched
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-surface-100 text-surface-600 border-surface-200 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-200"
      }`}
    >
      {matched && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
      {skill}
    </span>
  );
}
