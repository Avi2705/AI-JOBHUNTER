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

import CompanyLogo from "../ui/CompanyLogo";

// ── main component ────────────────────────────────────────────────────────────

export default function JobCard({
  job,
  isSaved = false,
  isApplied = false,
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
        rounded-2xl border border-slate-200 p-5 cursor-pointer bg-white
        transition-all duration-200
        hover:border-[#F59E0B] hover:-translate-y-0.5
        hover:shadow-md
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]
        ${className}
      `}
    >
      {/* ── APPLIED / NEW badges ────────────────────────────────────────────── */}
      <div className="absolute top-4 right-14 flex items-center gap-1.5">
        {isApplied && (
          <span className="text-[10px] font-bold bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#EA580C] px-2 py-0.5 rounded-full flex items-center gap-1">
            ✓ APPLIED
          </span>
        )}
        {!isApplied && isNew && (
          <span className="text-[10px] font-bold bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] px-2 py-0.5 rounded-full">
            NEW
          </span>
        )}
      </div>

      {/* ── Save button ─────────────────────────────────────────────────────── */}
      {onToggleSave && (
        <button
          onClick={handleSaveClick}
          aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
          className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center border transition-all z-10 ${
            isSaved
              ? "bg-[#F59E0B]/15 border-[#F59E0B] text-[#EA580C]"
              : "bg-slate-100 border-slate-200 text-[#64748B] hover:text-[#EA580C] hover:border-[#F59E0B]"
          }`}
        >
          <Bookmark size={15} className={isSaved ? "fill-[#EA580C]" : ""} />
        </button>
      )}

      {/* ── HEADER: logo + title + company ──────────────────────────────────── */}
      <div className="flex items-start gap-3 pr-32">
        <CompanyLogo companyName={companyName || title} logoUrl={companyLogo} size="md" />

        <div className="min-w-0 flex-1">
          <h3 className="font-display font-bold text-[#0F172A] text-[18px] leading-snug group-hover:text-[#EA580C] transition-colors line-clamp-2 mb-1">
            {title}
          </h3>
          {companyName && (
            <div className="flex items-center gap-1.5 text-[15px] text-[#475569] font-semibold">
              <Building2 size={13} className="text-[#64748B] shrink-0" />
              <span className="truncate">{companyName}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── METADATA row ────────────────────────────────────────────────────── */}
      {hasMetaRow && (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#334155]">
          {location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#64748B] shrink-0" />
              {location}
            </span>
          )}
          {(jobType || workMode) && (
            <span className="flex items-center gap-1.5">
              <Briefcase size={13} className="text-[#64748B] shrink-0" />
              {[workMode, jobType].filter(Boolean).join(" · ")}
            </span>
          )}
          {salaryDisplay && (
            <span className="flex items-center gap-1.5 font-bold text-[#EA580C]">
              <DollarSign size={13} className="shrink-0 text-[#EA580C]" />
              {salaryDisplay}
            </span>
          )}
          {exp && (
            <span className="flex items-center gap-1.5">
              <Briefcase size={13} className="text-[#64748B] shrink-0" />
              {exp}
            </span>
          )}
        </div>
      )}

      {/* ── SKILLS ──────────────────────────────────────────────────────────── */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {skills.slice(0, 4).map((s, i) => (
            <span
              key={i}
              className="text-[13px] font-medium px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[#0F172A]"
            >
              {typeof s === "string" ? s : s?.name || String(s)}
            </span>
          ))}
          {skills.length > 4 && (
            <span className="text-[13px] text-[#64748B] self-center font-medium">+{skills.length - 4} more</span>
          )}
        </div>
      )}

      {/* ── AI match score ───────────────────────────────────────────────────── */}
      {matchScore !== null && matchScore !== undefined && (
        <div className="flex items-center gap-1.5 text-xs">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] font-semibold">
            ✦ {matchScore}% Match
          </div>
        </div>
      )}

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between pt-3 border-t border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: posted time + job ID */}
        <div className="flex items-center gap-3 text-[13px] text-[#64748B]">
          {postedAgo && (
            <span className="flex items-center gap-1.5">
              <Clock size={13} />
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
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 hover:border-[#F59E0B] hover:text-[#EA580C] transition-all font-mono cursor-pointer select-none text-[#334155] text-[12px]"
            >
              <Hash size={10} />
              {copied ? <span className="text-[#EA580C] font-bold">Copied!</span> : String(jobId).slice(-8)}
            </button>
          )}
        </div>

        {/* Right: CTA — view job detail */}
        <Link
          to={`/job/${jobId}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#F59E0B] hover:text-[#EA580C] transition-colors group-hover:translate-x-0.5"
          aria-label={`View details for ${title}`}
        >
          View Job
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
