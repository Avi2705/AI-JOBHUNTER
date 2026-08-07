import React from "react";

// ── Simple sparkline bars — no external chart library needed ──────────────────
// Data is still placeholder; when a real analytics API is added,
// replace `chartdata` with live data passed as a prop.

const chartdata = [
  { date: "Mon", Applications: 12 },
  { date: "Tue", Applications: 19 },
  { date: "Wed", Applications: 8  },
  { date: "Thu", Applications: 24 },
  { date: "Fri", Applications: 18 },
  { date: "Sat", Applications: 7  },
  { date: "Sun", Applications: 14 },
];

const MAX = Math.max(...chartdata.map((d) => d.Applications));

export default function DashboardAreaChart() {
  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="font-semibold text-gray-800">Applications This Week</p>
          <p className="text-xs text-gray-400 mt-0.5">Daily application volume</p>
        </div>
        <span className="badge badge-primary badge-outline text-xs">Last 7 days</span>
      </div>

      {/* Bar chart */}
      <div className="flex items-end gap-2 h-32">
        {chartdata.map((d) => {
          const pct = Math.round((d.Applications / MAX) * 100);
          return (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group">
              <span className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                {d.Applications}
              </span>
              <div
                className="w-full rounded-t-md bg-primary/80 hover:bg-primary transition-all duration-300"
                style={{ height: `${pct}%` }}
                title={`${d.date}: ${d.Applications} applications`}
              />
              <span className="text-xs text-gray-400">{d.date}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
