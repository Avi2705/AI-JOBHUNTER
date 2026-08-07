import React from "react";

// ── Department hiring breakdown — CSS-only, no chart library ─────────────────
const departments = [
  { name: "Engineering",       count: 42, color: "bg-blue-500"   },
  { name: "Product & Design",  count: 18, color: "bg-violet-500" },
  { name: "Sales",             count: 15, color: "bg-emerald-500"},
  { name: "Marketing",         count: 12, color: "bg-amber-500"  },
  { name: "Operations",        count:  8, color: "bg-rose-500"   },
  { name: "Human Resources",   count:  5, color: "bg-cyan-500"   },
];

const TOTAL = departments.reduce((s, d) => s + d.count, 0);

export default function DashBoardDonutChart() {
  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm p-5">
      <div className="mb-5">
        <p className="font-semibold text-gray-800">Hiring by Department</p>
        <p className="text-xs text-gray-400 mt-0.5">Distribution of open roles</p>
      </div>

      <div className="space-y-3">
        {departments.map((dept) => {
          const pct = Math.round((dept.count / TOTAL) * 100);
          return (
            <div key={dept.name}>
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${dept.color} shrink-0`} />
                  {dept.name}
                </span>
                <span className="font-medium text-gray-700">{pct}%</span>
              </div>
              <div className="w-full bg-base-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full ${dept.color} transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 mt-4 text-center">
        {TOTAL} total open positions
      </p>
    </div>
  );
}
