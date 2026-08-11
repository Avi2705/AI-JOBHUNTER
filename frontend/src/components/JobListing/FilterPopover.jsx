import React, { useEffect, useRef, useState } from "react";
import { X, SlidersHorizontal, Check } from "lucide-react";

const JOB_TYPES    = ["Full-time", "Part-time", "Internship", "Freelance"];
const WORK_MODES   = ["Remote", "Hybrid", "Onsite"];
const DATE_OPTIONS = [
  { label: "Today",      value: "today"      },
  { label: "This week",  value: "this_week"  },
  { label: "This month", value: "this_month" },
];
const SALARY_OPTIONS = [
  { label: "Under ₹3L",    from: 0,         to: 300_000        },
  { label: "₹3L – ₹6L",   from: 300_000,   to: 600_000        },
  { label: "₹6L – ₹10L",  from: 600_000,   to: 1_000_000      },
  { label: "₹10L – ₹20L", from: 1_000_000, to: 2_000_000      },
  { label: "₹20L+",       from: 2_000_000, to: 10_000_000_000 },
];

export function countActiveFilters(f) {
  let n = 0;
  if (f.datePosted)                                                    n++;
  if (f.jobTypes?.length)                                              n += f.jobTypes.length;
  if (f.workMode?.length)                                              n += f.workMode.length;
  if (f.experience < 30)                                               n++;
  if (f.salaryRange?.from > 0 || f.salaryRange?.to < 10_000_000_000)  n++;
  return n;
}

export function activeFilterChips(f) {
  const chips = [];
  f.jobTypes?.forEach((t) => chips.push({ key: `type-${t}`, label: t }));
  f.workMode?.forEach((m) => chips.push({ key: `mode-${m}`, label: m }));
  if (f.datePosted) {
    const d = DATE_OPTIONS.find((o) => o.value === f.datePosted);
    chips.push({ key: "date", label: d?.label || f.datePosted });
  }
  if (f.experience < 30)
    chips.push({ key: "exp", label: `≤ ${f.experience} yrs exp` });
  const salOpt = SALARY_OPTIONS.find(
    (o) => o.from === f.salaryRange?.from && o.to === f.salaryRange?.to
  );
  if (salOpt) chips.push({ key: "salary", label: salOpt.label });
  return chips;
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-[#5a5a80] uppercase tracking-[0.14em] mb-2.5">
        {title}
      </p>
      {children}
    </div>
  );
}

function TogglePill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 ${
        active
          ? "bg-indigo-600/25 border-indigo-500/50 text-indigo-200"
          : "bg-white/4 border-white/8 text-[#a0a0c8] hover:border-indigo-500/30 hover:text-[#e0e7ff]"
      }`}
    >
      {active && <Check size={10} strokeWidth={3} className="text-indigo-300 shrink-0" />}
      {label}
    </button>
  );
}

export default function FilterPopover({ filters, onApply, onClose }) {
  const [draft, setDraft] = useState(() => ({ ...filters }));
  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose();
    };
    const t = setTimeout(() => document.addEventListener("mousedown", handler), 80);
    return () => { clearTimeout(t); document.removeEventListener("mousedown", handler); };
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const toggleArr = (key, val) =>
    setDraft((p) => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter((v) => v !== val) : [...p[key], val],
    }));

  const clearAll = () =>
    setDraft((p) => ({
      ...p,
      datePosted: "",
      jobTypes: [],
      experience: 30,
      salaryRange: { from: 0, to: 10_000_000_000 },
      workMode: [],
    }));

  const applyAndClose = () => { onApply(draft); onClose(); };

  const draftCount = countActiveFilters(draft);
  const activeSalary = SALARY_OPTIONS.find(
    (o) => o.from === draft.salaryRange?.from && o.to === draft.salaryRange?.to
  );

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Job filters"
      className="absolute z-50 top-full mt-2 right-0 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 overflow-hidden animate-scale-in"
      style={{
        background: "var(--bg-card-2)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)",
      }}
    >
      {/* Top accent */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/8">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-indigo-400" />
          <span className="font-display font-bold text-[#f0f0ff] text-sm">Filters</span>
          {draftCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
              {draftCount}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5a5a80] hover:text-[#e0e7ff] hover:bg-white/8 transition-all"
          aria-label="Close filters"
        >
          <X size={14} />
        </button>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-5 max-h-[68vh] overflow-y-auto">

        {/* Job Type */}
        <Section title="Job Type">
          <div className="flex flex-wrap gap-2">
            {JOB_TYPES.map((t) => (
              <TogglePill key={t} label={t}
                active={draft.jobTypes.includes(t)}
                onClick={() => toggleArr("jobTypes", t)} />
            ))}
          </div>
        </Section>

        {/* Work Mode */}
        <Section title="Work Mode">
          <div className="flex flex-wrap gap-2">
            {WORK_MODES.map((m) => (
              <TogglePill key={m} label={m}
                active={draft.workMode.includes(m)}
                onClick={() => toggleArr("workMode", m)} />
            ))}
          </div>
        </Section>

        {/* Date Posted */}
        <Section title="Date Posted">
          <div className="flex flex-wrap gap-2">
            {DATE_OPTIONS.map((o) => (
              <TogglePill key={o.value} label={o.label}
                active={draft.datePosted === o.value}
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    datePosted: p.datePosted === o.value ? "" : o.value,
                  }))
                }
              />
            ))}
          </div>
        </Section>

        {/* Experience */}
        <Section title="Max Experience">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#5a5a80]">Years</span>
            <span className="text-xs font-bold text-indigo-400">
              {draft.experience < 30 ? `≤ ${draft.experience} yrs` : "Any"}
            </span>
          </div>
          <input
            type="range"
            min="0" max="30" step="1"
            value={draft.experience}
            onChange={(e) => setDraft((p) => ({ ...p, experience: Number(e.target.value) }))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{
              accentColor: "#4f46e5",
              background: `linear-gradient(to right, #4f46e5 0%, #4f46e5 ${(draft.experience / 30) * 100}%, rgba(255,255,255,0.12) ${(draft.experience / 30) * 100}%, rgba(255,255,255,0.12) 100%)`,
            }}
            aria-label="Maximum years of experience"
          />
          <div className="flex justify-between text-[10px] text-[#5a5a80] mt-1">
            <span>Fresher</span><span>30 yrs</span>
          </div>
        </Section>

        {/* Salary */}
        <Section title="Salary (Annual)">
          <div className="space-y-1">
            {SALARY_OPTIONS.map((o) => {
              const active = activeSalary?.label === o.label;
              return (
                <button
                  key={o.label}
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      salaryRange: active
                        ? { from: 0, to: 10_000_000_000 }
                        : { from: o.from, to: o.to },
                    }))
                  }
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all duration-150 ${
                    active
                      ? "bg-indigo-600/15 border-indigo-500/40"
                      : "border-transparent hover:bg-white/4"
                  }`}
                  aria-pressed={active}
                >
                  <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${active ? "border-indigo-400" : "border-white/20"}`}>
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                  </div>
                  <span className={`text-sm ${active ? "text-[#e0e7ff] font-semibold" : "text-[#a0a0c8]"}`}>
                    {o.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-white/8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={clearAll}
          disabled={draftCount === 0}
          className="text-sm font-semibold text-[#5a5a80] hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Clear all
        </button>
        <button
          type="button"
          onClick={applyAndClose}
          className="btn-neon px-5 py-2 text-sm rounded-xl flex items-center gap-2"
        >
          Apply{draftCount > 0 && ` (${draftCount})`}
        </button>
      </div>
    </div>
  );
}
