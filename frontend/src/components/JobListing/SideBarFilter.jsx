import React from "react";
import { X, SlidersHorizontal } from "lucide-react";

const JOB_TYPES    = ["Full-time", "Part-time", "Internship", "Freelance"];
const WORK_MODES   = ["Remote", "Hybrid", "Onsite"];
const DATE_OPTIONS = [
  { label: "Today",      value: "today"      },
  { label: "This week",  value: "this_week"  },
  { label: "This month", value: "this_month" },
];
const SALARY_OPTIONS = [
  { label: "Under ₹3L",    from: 0,          to: 300_000         },
  { label: "₹3L – ₹6L",   from: 300_000,    to: 600_000         },
  { label: "₹6L – ₹10L",  from: 600_000,    to: 1_000_000       },
  { label: "₹10L – ₹20L", from: 1_000_000,  to: 2_000_000       },
  { label: "₹20L+",       from: 2_000_000,  to: 10_000_000_000  },
];

function countActive(f) {
  let n = 0;
  if (f.datePosted)        n++;
  if (f.jobTypes?.length)  n += f.jobTypes.length;
  if (f.workMode?.length)  n += f.workMode.length;
  if (f.experience < 30)   n++;
  if (f.salaryRange?.from > 0 || f.salaryRange?.to < 10_000_000_000) n++;
  return n;
}

function FilterSection({ title, children }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-[#5a5a80] uppercase tracking-[0.12em] mb-3">{title}</p>
      {children}
    </div>
  );
}

export default function SideBarFilter({ filters, setFilters }) {
  const toggle = (key, val) =>
    setFilters((p) => ({
      ...p,
      [key]: p[key].includes(val)
        ? p[key].filter((v) => v !== val)
        : [...p[key], val],
    }));

  const clear = () =>
    setFilters({
      search: "", location: "", datePosted: "",
      jobTypes: [], experience: 30,
      salaryRange: { from: 0, to: 10_000_000_000 },
      workMode: [],
    });

  const count = countActive(filters);

  return (
    <aside
      className="rounded-2xl border border-white/8 overflow-hidden"
      style={{ background: "var(--bg-card-2)" }}
      aria-label="Job filters"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/7">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-indigo-400" />
          <span className="font-display font-bold text-white text-sm">Filters</span>
          {count > 0 && (
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
              {count}
            </span>
          )}
        </div>
        {count > 0 && (
          <button
            onClick={clear}
            className="flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>

      <div className="px-5 py-5 space-y-6">

        {/* Date Posted */}
        <FilterSection title="Date Posted">
          <div className="space-y-2">
            {DATE_OPTIONS.map((o) => (
              <label key={o.value} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="radio"
                  name="datePosted"
                  checked={filters.datePosted === o.value}
                  onChange={() => setFilters((p) => ({ ...p, datePosted: o.value }))}
                  className="accent-indigo-500 w-3.5 h-3.5"
                  aria-label={o.label}
                />
                <span className="text-sm text-[#a0a0c8] group-hover:text-white transition-colors">{o.label}</span>
              </label>
            ))}
            {filters.datePosted && (
              <button onClick={() => setFilters((p) => ({ ...p, datePosted: "" }))}
                className="text-xs text-[#5a5a80] hover:text-rose-400 transition-colors mt-1">
                ✕ Clear
              </button>
            )}
          </div>
        </FilterSection>

        <div className="h-px bg-white/6" />

        {/* Job Type */}
        <FilterSection title="Job Type">
          <div className="flex flex-wrap gap-2">
            {JOB_TYPES.map((t) => {
              const active = filters.jobTypes.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggle("jobTypes", t)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-900/50"
                      : "bg-white/4 text-[#a0a0c8] border-white/8 hover:border-indigo-500/40 hover:text-indigo-300"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </FilterSection>

        <div className="h-px bg-white/6" />

        {/* Work Mode */}
        <FilterSection title="Work Mode">
          <div className="space-y-2">
            {WORK_MODES.map((m) => (
              <label key={m} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.workMode.includes(m)}
                  onChange={() => toggle("workMode", m)}
                  className="accent-indigo-500 w-3.5 h-3.5 rounded"
                  aria-label={m}
                />
                <span className="text-sm text-[#a0a0c8] group-hover:text-white transition-colors">{m}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        <div className="h-px bg-white/6" />

        {/* Experience */}
        <FilterSection title="Experience">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[#5a5a80]">Max years</span>
            <span className="text-xs font-bold text-indigo-400">
              {filters.experience < 30 ? `≤ ${filters.experience} yrs` : "Any"}
            </span>
          </div>
          <input
            type="number"
            min="0" max="30"
            value={filters.experience}
            onChange={(e) => setFilters((p) => ({ ...p, experience: Number(e.target.value) }))}
            className="w-full px-3 py-2 rounded-xl border border-white/8 bg-white/4 text-white text-sm outline-none focus:border-indigo-500/50 transition-all"
            aria-label="Years of experience"
          />
          <div className="flex justify-between text-[10px] text-[#5a5a80] mt-1.5 px-0.5">
            <span>Fresher</span>
            <span>30+ yrs</span>
          </div>
        </FilterSection>

        <div className="h-px bg-white/6" />

        {/* Salary */}
        <FilterSection title="Salary (Per Year)">
          <div className="space-y-2">
            {SALARY_OPTIONS.map((o) => {
              const active =
                filters.salaryRange?.from === o.from &&
                filters.salaryRange?.to === o.to;
              return (
                <label key={o.label} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="radio"
                    name="salary"
                    checked={active}
                    onChange={() => setFilters((p) => ({ ...p, salaryRange: { from: o.from, to: o.to } }))}
                    className="accent-indigo-500 w-3.5 h-3.5"
                    aria-label={o.label}
                  />
                  <span className="text-sm text-[#a0a0c8] group-hover:text-white transition-colors">{o.label}</span>
                </label>
              );
            })}
            {(filters.salaryRange?.from > 0 || filters.salaryRange?.to < 10_000_000_000) && (
              <button
                onClick={() => setFilters((p) => ({ ...p, salaryRange: { from: 0, to: 10_000_000_000 } }))}
                className="text-xs text-[#5a5a80] hover:text-rose-400 transition-colors mt-1"
              >
                ✕ Clear
              </button>
            )}
          </div>
        </FilterSection>

      </div>
    </aside>
  );
}
