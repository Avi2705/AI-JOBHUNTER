import React from "react";

const JOB_TYPES  = ["Full-time", "Part-time", "Internship", "Freelance"];
const WORK_MODES = ["Onsite", "Hybrid", "Remote"];
const DATE_OPTIONS = [
  { label: "Today",      value: "today"      },
  { label: "This week",  value: "this_week"  },
  { label: "This month", value: "this_month" },
];
const SALARY_OPTIONS = [
  { label: "Under ₹3L",    from: 0,       to: 300000    },
  { label: "₹3L – ₹6L",   from: 300000,  to: 600000    },
  { label: "₹6L – ₹10L",  from: 600000,  to: 1000000   },
  { label: "₹10L – ₹20L", from: 1000000, to: 2000000   },
  { label: "₹20L+",       from: 2000000, to: 10000000000 },
];

const activeCount = (filters) => {
  let n = 0;
  if (filters.datePosted)          n++;
  if (filters.jobTypes.length)     n += filters.jobTypes.length;
  if (filters.workMode.length)     n += filters.workMode.length;
  if (filters.experience < 30)     n++;
  if (filters.salaryRange.from > 0 || filters.salaryRange.to < 10000000000) n++;
  return n;
};

export default function SideBarFilter({ filters, setFilters }) {
  const toggle = (key, val) =>
    setFilters((p) => ({
      ...p,
      [key]: p[key].includes(val) ? p[key].filter((v) => v !== val) : [...p[key], val],
    }));

  const setSalary = (from, to) =>
    setFilters((p) => ({ ...p, salaryRange: { from, to } }));

  const clear = () =>
    setFilters({ search: "", location: "", datePosted: "", jobTypes: [], experience: 30, salaryRange: { from: 0, to: 10000000000 }, workMode: [] });

  const count = activeCount(filters);

  return (
    <aside className="bg-white rounded-2xl border border-base-200 p-5 text-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <i className="fa-solid fa-sliders text-primary" />
          <span className="font-semibold text-gray-800">Filters</span>
          {count > 0 && (
            <span className="bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {count}
            </span>
          )}
        </div>
        {count > 0 && (
          <button onClick={clear} className="text-xs text-red-500 hover:text-red-700 font-semibold underline underline-offset-2">
            Clear all
          </button>
        )}
      </div>

      {/* Date Posted */}
      <div className="mb-5">
        <p className="font-semibold text-gray-700 mb-3">Date Posted</p>
        <div className="flex flex-col gap-2">
          {DATE_OPTIONS.map((o) => (
            <label key={o.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="datePosted"
                className="radio radio-primary radio-sm"
                checked={filters.datePosted === o.value}
                onChange={() => setFilters((p) => ({ ...p, datePosted: o.value }))}
              />
              <span className="text-gray-600 group-hover:text-gray-900 transition">{o.label}</span>
            </label>
          ))}
          {filters.datePosted && (
            <button onClick={() => setFilters((p) => ({ ...p, datePosted: "" }))}
              className="text-xs text-gray-400 hover:text-red-500 text-left mt-1">
              ✕ Clear date
            </button>
          )}
        </div>
      </div>

      <div className="divider my-3" />

      {/* Job Type */}
      <div className="mb-5">
        <p className="font-semibold text-gray-700 mb-3">Job Type</p>
        <div className="grid grid-cols-2 gap-2">
          {JOB_TYPES.map((t) => {
            const active = filters.jobTypes.includes(t);
            return (
              <button
                key={t}
                onClick={() => toggle("jobTypes", t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  active
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divider my-3" />

      {/* Work Mode */}
      <div className="mb-5">
        <p className="font-semibold text-gray-700 mb-3">Work Mode</p>
        <div className="flex flex-col gap-2">
          {WORK_MODES.map((m) => (
            <label key={m} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm"
                checked={filters.workMode.includes(m)}
                onChange={() => toggle("workMode", m)}
              />
              <span className="text-gray-600">{m}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="divider my-3" />

      {/* Experience */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-3">
          <p className="font-semibold text-gray-700">Experience</p>
          <span className="text-primary text-xs font-bold">
            {filters.experience < 30 ? `Up to ${filters.experience} yrs` : "Any"}
          </span>
        </div>
        <input
          type="range" min="0" max="30"
          value={filters.experience}
          onChange={(e) => setFilters((p) => ({ ...p, experience: Number(e.target.value) }))}
          className="range range-primary range-sm w-full"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0 yrs</span><span>30 yrs</span>
        </div>
      </div>

      <div className="divider my-3" />

      {/* Salary */}
      <div>
        <p className="font-semibold text-gray-700 mb-3">Salary (Per Year)</p>
        <div className="flex flex-col gap-2">
          {SALARY_OPTIONS.map((o) => {
            const active = filters.salaryRange.from === o.from && filters.salaryRange.to === o.to;
            return (
              <label key={o.label} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="salary"
                  className="radio radio-primary radio-sm"
                  checked={active}
                  onChange={() => setSalary(o.from, o.to)}
                />
                <span className="text-gray-600">{o.label}</span>
              </label>
            );
          })}
          {(filters.salaryRange.from > 0 || filters.salaryRange.to < 10000000000) && (
            <button
              onClick={() => setSalary(0, 10000000000)}
              className="text-xs text-gray-400 hover:text-red-500 text-left mt-1"
            >
              ✕ Clear salary
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
