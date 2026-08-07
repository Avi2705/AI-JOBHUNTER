import React from "react";

const DEFAULT_LOGO = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

const TYPE_STYLES = {
  "Full-time":  { bg: "bg-blue-50",   text: "text-blue-600"   },
  "Part-time":  { bg: "bg-yellow-50", text: "text-yellow-700" },
  "Internship": { bg: "bg-purple-50", text: "text-purple-600" },
  "Freelance":  { bg: "bg-green-50",  text: "text-green-700"  },
};

const MODE_STYLES = {
  "Remote": { bg: "bg-emerald-50", text: "text-emerald-600" },
  "Hybrid": { bg: "bg-orange-50",  text: "text-orange-600"  },
  "Onsite": { bg: "bg-gray-100",   text: "text-gray-600"    },
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60)   return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24)   return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30)   return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

export default function JobCard({ job, redirectToDetail }) {
  const { title, salaryRange, location, type, workMode, skills, employer, _id, isExternal, source } = job;
  const { companyLogo, companyName } = employer?.userProfile || {};

  const typeStyle = TYPE_STYLES[type]  || { bg: "bg-gray-100",   text: "text-gray-600" };
  const modeStyle = MODE_STYLES[workMode] || { bg: "bg-gray-100", text: "text-gray-600" };

  const salary = salaryRange?.from && salaryRange?.to
    ? `₹${(salaryRange.from / 100000).toFixed(1)}L – ₹${(salaryRange.to / 100000).toFixed(1)}L`
    : null;

  return (
    <div
      onClick={() => redirectToDetail(_id)}
      className="bg-white border border-base-200 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative"
    >
      {/* Top row */}
      <div className="flex items-start gap-4">
        {/* Logo */}
        <div className="w-12 h-12 rounded-xl border border-base-200 bg-base-100 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={companyLogo || DEFAULT_LOGO}
            alt={companyName}
            className="w-10 h-10 object-contain"
            onError={(e) => { e.currentTarget.src = DEFAULT_LOGO; }}
          />
        </div>

        {/* Title + Company */}
        <div className="flex-1 min-w-0 pr-6">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 text-base leading-tight group-hover:text-primary transition-colors line-clamp-2">
              {title}
            </h3>
          </div>
          <p className="text-sm text-gray-500 mt-0.5 truncate">{companyName || "Company"}</p>
        </div>

        {/* Date + arrow */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          {job.datePosted && (
            <span className="text-xs text-gray-400">{timeAgo(job.datePosted)}</span>
          )}
          <i className="fa-solid fa-arrow-right text-xs text-gray-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1" />
        </div>
      </div>

      {/* Chips row */}
      <div className="flex flex-wrap gap-2 mt-3">
        {type && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${typeStyle.bg} ${typeStyle.text}`}>
            {type}
          </span>
        )}
        {workMode && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${modeStyle.bg} ${modeStyle.text}`}>
            {workMode}
          </span>
        )}
        {isExternal && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-sky-50 text-sky-600 capitalize">
            {source || "External"}
          </span>
        )}
      </div>

      {/* Info row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm">
        {location && (
          <span className="flex items-center gap-1.5 text-gray-500">
            <i className="fa-solid fa-location-dot text-gray-400 text-xs" />
            {location}
          </span>
        )}
        {salary ? (
          <span className="flex items-center gap-1.5 font-semibold text-gray-800">
            <i className="fa-solid fa-indian-rupee-sign text-gray-500 text-xs" />
            {salary} / yr
          </span>
        ) : (
          <span className="text-gray-400 text-xs italic">Salary not disclosed</span>
        )}
      </div>

      {/* Skills */}
      {skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {skills.slice(0, 4).map((s, i) => (
            <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-md font-medium">
              {s}
            </span>
          ))}
          {skills.length > 4 && (
            <span className="text-xs text-gray-400 self-center">+{skills.length - 4} more</span>
          )}
        </div>
      )}
    </div>
  );
}
