import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin, Bookmark, ArrowRight,
  Clock, Briefcase, DollarSign, Building2, Hash,
} from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60)  return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24)  return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30)  return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

function formatSalary(salaryRange, currency = "₹") {
  if (!salaryRange) return null;
  const { from, to } = salaryRange;
  if (!from && !to) return null;
  const fmt = (n) => n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`;
  if (from && to) return `${currency}${fmt(from)} – ${currency}${fmt(to)} / yr`;
  if (from)       return `${currency}${fmt(from)}+ / yr`;
  if (to)         return `Up to ${currency}${fmt(to)} / yr`;
  return null;
}

function CompanyAvatar({ name, logoUrl, size = "md" }) {
  const [imgError, setImgError] = React.useState(false);
  const dim = size === "md" ? "w-12 h-12" : "w-10 h-10";
  const initial = (name || "?").charAt(0).toUpperCase();

  if (logoUrl && !imgError) {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-white/10 bg-[#111128] shrink-0`}>
        <img
          src={logoUrl}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // Deterministic color from name
  const colors = [
    "from-indigo-600 to-violet-700",
    "from-emerald-600 to-teal-700",
    "from-rose-600 to-pink-700",
    "from-amber-600 to-orange-700",
    "from-sky-600 to-blue-700",
    "from-violet-600 to-purple-700",
  ];
  const colorIdx = (name?.charCodeAt(0) || 0) % colors.length;

  return (
    <div
      className={`${dim} rounded-xl bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center shrink-0 border border-white/10`}
      aria-hidden="true"
    >
      <span className="text-white font-bold text-base select-none">{initial}</span>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────

export default function JobCard({
  job,
  isSaved = false,
  onToggleSave,
  matchScore = null,
  className = "",
}) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  if (!job) return null;

  // ── Normalise fields — works for BOTH direct & external job shapes ─────────
  const jobId      = job._id || job.id;
  const title      = job.title || "Untitled Position";
  const isExternal = !!job.isExternal
  const sourceUrl  = job.sourceUrl || null;

  // Company info lives under employer.userProfile for both types
  const companyName = job.employer?.userProfile?.companyName || null;
  const companyLogo = job.employer?.userProfile?.companyLogo || null;

  // Location
  const location = job.location || null;

  // Job type / work mode
  const jobType  = job.type     || null;
  const workMode = job.workMode || null;

  // Salary — direct jobs use salaryRange, external may too
  const salaryDisplay = formatSalary(job.salaryRange, job.salaryRange?.currency || "₹");

  // Experience
  const exp = (job.experience !== undefined && job.experience !== null)
    ? (job.experience === 0 ? "Fresher / Any" : `${job.experience}+ yrs`)
    : null;

  // Skills
  const skills = Array.isArray(job.skills) ? job.skills.filter(Boolean) : [];

  // Date
  const postedAgo = timeAgo(job.datePosted || job.createdAt);
  const isNew     = job.datePosted
    ? Date.now() - new Date(job.datePosted).getTime() < 86400000 * 2
    : false;

  // ── derived flags ─────────────────────────────────────────────────────────
  const hasMetaRow = location || jobType || workMode || salaryDisplay || exp;

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleSave?.(jobId);
  };

  const handleCardClick = () => navigate(`/job/${jobId}`);

  return (
    <article
      onClick={handleCardClick}
      onKeyDown={(e) => e.key === "Enter" && handleCardClick()}
      tabIndex={0}
      role="article"
      aria-label={`${title}${companyName ? ` at ${companyName}` : ""}`}
      className={`
        group relative flex flex-col justify-between gap-4
        rounded-2xl border border-white/8 p-5 cursor-pointer
        transition-all duration-250
        hover:border-indigo-500/40 hover:-translate-y-0.5
        hover:shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_24px_rgba(79,70,229,0.1)]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60
        ${className}
      `}
      style={{ background: "var(--bg-card-2)" }}
    >
      {/* Top accent line on hover */}
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />

      {/* ── NEW badge ──────────────────────────────────────────────────────── */}
      {isNew && (
        <span className="absolute top-4 right-14 text-[10px] font-bold bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full">
          NEW
        </span>
      )}

      {/* ── Save button ─────────────────────────────────────────────────────── */}
      {onToggleSave && (
        <button
          onClick={handleSaveClick}
          aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
          className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center border transition-all z-10 ${
            isSaved
              ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
              : "bg-white/4 border-white/8 text-[#5a5a80] hover:text-[#e0e7ff] hover:border-white/20"
          }`}
        >
          <Bookmark size={15} className={isSaved ? "fill-indigo-400" : ""} />
        </button>
      )}

      {/* ── HEADER: logo + title + company ──────────────────────────────────── */}
      <div className="flex items-start gap-3 pr-9">
        <CompanyAvatar name={companyName || title} logoUrl={companyLogo} />

        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold text-[#f0f0ff] text-[15px] leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2 mb-0.5">
            {title}
          </h3>
          {companyName && (
            <div className="flex items-center gap-1.5 text-sm text-[#c0c0e0] font-medium">
              <Building2 size={12} className="text-[#5a5a80] shrink-0" />
              <span className="truncate">{companyName}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── METADATA row ────────────────────────────────────────────────────── */}
      {hasMetaRow && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#a0a0c8]">
          {location && (
            <span className="flex items-center gap-1">
              <MapPin size={11} className="text-[#5a5a80] shrink-0" />
              {location}
            </span>
          )}
          {(jobType || workMode) && (
            <span className="flex items-center gap-1">
              <Briefcase size={11} className="text-[#5a5a80] shrink-0" />
              {[workMode, jobType].filter(Boolean).join(" · ")}
            </span>
          )}
          {salaryDisplay && (
            <span className="flex items-center gap-1 font-semibold text-emerald-400">
              <DollarSign size={11} className="shrink-0" />
              {salaryDisplay}
            </span>
          )}
          {exp && (
            <span className="flex items-center gap-1">
              <Briefcase size={11} className="text-[#5a5a80] shrink-0" />
              {exp}
            </span>
          )}
        </div>
      )}

      {/* ── SKILLS ──────────────────────────────────────────────────────────── */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 4).map((s, i) => (
            <span
              key={i}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300"
            >
              {typeof s === "string" ? s : s?.name || String(s)}
            </span>
          ))}
          {skills.length > 4 && (
            <span className="text-[11px] text-[#5a5a80] self-center">+{skills.length - 4}</span>
          )}
        </div>
      )}

      {/* ── AI match score ───────────────────────────────────────────────────── */}
      {matchScore !== null && matchScore !== undefined && (
        <div className="flex items-center gap-1.5 text-xs">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-semibold">
            ✦ {matchScore}% Match
          </div>
        </div>
      )}

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between pt-3 border-t border-white/6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: posted time + job ID */}
        <div className="flex items-center gap-3 text-[11px] text-[#5a5a80]">
          {postedAgo && (
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {postedAgo}
            </span>
          )}
          {jobId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(String(jobId));
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              title={`Job ID: ${jobId} — click to copy`}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/4 border border-white/8 hover:border-indigo-500/30 hover:text-indigo-400 transition-all font-mono cursor-pointer select-none"
            >
              <Hash size={9} />
              {copied ? <span className="text-emerald-400">Copied!</span> : String(jobId).slice(-8)}
            </button>
          )}
        </div>

        {/* Right: CTA — always navigate to internal job detail page */}
        <Link
          to={`/job/${jobId}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors group-hover:translate-x-0.5"
          aria-label={`View details for ${title}`}
        >
          View Job
          <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}
