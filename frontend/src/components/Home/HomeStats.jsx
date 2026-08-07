import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiCall } from "../../services/apiBase";

// ── Format a raw number to a clean display string ─────────────────────────────
// 1 → 1, 8 → 8, 56 → 50+, 487 → 400+, 999 → 900+, 1050 → 1K+, 14200 → 14K+
function fmt(n) {
  if (!n || n < 10) return String(n ?? 0);
  if (n < 100)  return `${Math.floor(n / 10) * 10}+`;
  if (n < 1000) return `${Math.floor(n / 100) * 100}+`;
  if (n < 10000) return `${(n / 1000).toFixed(0)}K+`;
  return `${Math.floor(n / 1000)}K+`;
}

const FALLBACK = [
  { value: "500+",  label: "Active Jobs",      icon: "fa-briefcase",  color: "text-blue-600",   bg: "bg-blue-50",   link: "/jobs"      },
  { value: "100+",  label: "Companies",        icon: "fa-building",   color: "text-emerald-600",bg: "bg-emerald-50",link: "/companies" },
  { value: "50+",   label: "Job Seekers",      icon: "fa-users",      color: "text-orange-600", bg: "bg-orange-50", link: null         },
  { value: "20+",   label: "Employers Hiring", icon: "fa-user-tie",   color: "text-violet-600", bg: "bg-violet-50", link: null         },
];

export default function HomeStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiCall("get", "/admin/stats")
      .then((res) => setStats(res?.data ?? null))
      .catch(() => {}); // silently fall back to static values
  }, []);

  const CARDS = stats
    ? [
        { value: fmt(stats.totalAllJobs ?? stats.totalJobs),  label: "Active Jobs",      icon: "fa-briefcase",  color: "text-blue-600",   bg: "bg-blue-50",   link: "/jobs"      },
        { value: fmt(stats.totalEmployers),                    label: "Companies Hiring", icon: "fa-building",   color: "text-emerald-600",bg: "bg-emerald-50",link: "/companies" },
        { value: fmt(stats.totalJobSeekers),                   label: "Job Seekers",      icon: "fa-users",      color: "text-orange-600", bg: "bg-orange-50", link: null         },
        { value: fmt((stats.totalJobSeekers ?? 0) + (stats.totalEmployers ?? 0)),
                                                               label: "Total Members",    icon: "fa-user-check", color: "text-violet-600", bg: "bg-violet-50", link: null         },
      ]
    : FALLBACK;

  return (
    <section className="bg-white py-14 border-b border-base-200">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {CARDS.map((s) => {
            const inner = (
              <div className={`flex flex-col items-center text-center gap-3 p-6 rounded-2xl border border-base-200 hover:shadow-md transition-shadow h-full ${s.link ? "hover:border-blue-200" : ""}`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.bg}`}>
                  <i className={`fa-solid ${s.icon} text-xl ${s.color}`} />
                </div>
                <div>
                  <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
                </div>
              </div>
            );
            return s.link
              ? <Link key={s.label} to={s.link}>{inner}</Link>
              : <div key={s.label}>{inner}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
