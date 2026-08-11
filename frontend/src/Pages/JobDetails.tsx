import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  MapPin, Briefcase, Sparkles, ArrowLeft,
  Share2, Bookmark, BookmarkCheck, Building2,
  CheckCircle2, ShieldCheck, DollarSign, Users, Clock,
} from "lucide-react";
import { contentService } from "../services/contentService";
import { userService } from "../services/userService";
import JobDescription from "../components/JobDetails/JobDescription";
import MatchScoreCard from "../components/JobDetails/MatchScoreCard";
import { JobCardSkeleton } from "../components/job-seeker/Skeleton";
import EmptyState from "../components/job-seeker/EmptyState";
import { toast } from "react-hot-toast";
import type { AnyJob } from "../types";

function timeAgo(dateStr: string | undefined) {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d < 1)  return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30)  return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

// Company avatar with fallback initial
function CompanyAvatar({ name, logoUrl }: { name: string; logoUrl?: string }) {
  const [err, setErr] = React.useState(false);
  const colors = [
    "from-indigo-600 to-violet-700", "from-emerald-600 to-teal-700",
    "from-rose-600 to-pink-700",     "from-amber-600 to-orange-700",
  ];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  const initial = (name || "?").charAt(0).toUpperCase();

  if (logoUrl && !err) {
    return (
      <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 bg-[#111128] shrink-0 shadow-lg">
        <img src={logoUrl} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
      </div>
    );
  }
  return (
    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 shadow-lg border border-white/10`}>
      <span className="text-white font-bold text-2xl select-none">{initial}</span>
    </div>
  );
}

export default function JobDetails() {
  const { id }     = useParams<{ id: string }>();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { userData, isLoading, status } = useSelector((s: any) => s.auth);
  const isJobSeeker     = userData?.role === "jobSeeker";
  const isAuthenticated = status && !!userData && !isLoading;

  const [job,          setJob]          = useState<AnyJob | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [applying,     setApplying]     = useState(false);
  const [applied,      setApplied]      = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [matchData,    setMatchData]    = useState<any>(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchFetched, setMatchFetched] = useState(false);
  const [matchError,   setMatchError]   = useState("");

  // Check applied status
  useEffect(() => {
    if (!job?._id || !userData?.userProfile?.applications) return;
    const alreadyApplied = (userData.userProfile.applications ?? [])
      .some((appId: any) => String(appId._id || appId) === job._id);
    setApplied(alreadyApplied);
  }, [job?._id, userData]);

  // Fetch job
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError("");
    contentService.getSingleJob(id)
      .then((res) => setJob(res.data ?? null))
      .catch(() => setError("We couldn't load this job."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!isAuthenticated) { navigate("/login", { state: { from: location } }); return; }
    if (!isJobSeeker || applying || !job?._id || applied) return;
    setApplying(true);
    try {
      await userService.applyForJob(job._id);
      setApplied(true);
      toast.success("Application submitted successfully!");
    } catch (e: any) {
      const msg = e?.message || "Something went wrong";
      if (msg.includes("already")) { setApplied(true); toast.error("You've already applied."); }
      else toast.error(msg);
    }
    setApplying(false);
  };

  const handleSave = async () => {
    if (!isAuthenticated) { navigate("/login", { state: { from: location } }); return; }
    if (!isJobSeeker || saving || !job?._id) return;
    setSaving(true);
    try {
      if (saved) {
        await userService.removeSavedJob(job._id);
        setSaved(false);
        toast.success("Removed from saved jobs.");
      } else {
        await userService.saveJob(job._id);
        setSaved(true);
        toast.success("Job saved!");
      }
    } catch (e: any) { toast.error(e?.message || "Could not update."); }
    setSaving(false);
  };

  const handleMatchScore = async () => {
    if (!isJobSeeker || matchFetched || matchLoading || !job?._id) return;
    setMatchLoading(true);
    setMatchError("");
    try {
      const res = await userService.getJobMatchScore(job._id, !!(job as any).isExternal);
      setMatchData(res.data);
      setMatchFetched(true);
    } catch (e: any) {
      setMatchError(e?.message || "Could not generate match score.");
    }
    setMatchLoading(false);
  };

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }
    catch { toast.error("Could not copy link."); }
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4" style={{ background: "var(--bg-base)" }}>
        <div className="max-w-5xl mx-auto space-y-4">
          {[1,2,3].map(i => <JobCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center" style={{ background: "var(--bg-base)" }}>
        <EmptyState icon={Briefcase} title="Job Unavailable"
          description={error || "This listing may have expired or been removed."}
          actionText="Browse Jobs" actionLink="/jobs" />
      </div>
    );
  }

  // ── Normalise fields ───────────────────────────────────────────────────────
  const j           = job as any;
  const title       = j.title       || "Untitled Position";
  const companyName = j.employer?.userProfile?.companyName || "Company";
  const companyLogo = j.employer?.userProfile?.companyLogo || "";
  const jobLocation = j.location    || null;
  const jobType     = j.type        || null;
  const workMode    = j.workMode    || null;
  const experience  = j.experience  ?? null;
  const openings    = j.numberOfOpenings   ?? null;
  const applicants  = j.numberOfApplicants ?? null;
  const posted      = timeAgo(j.datePosted || j.createdAt);
  const isExternal  = !!j.isExternal;

  const salaryDisplay = (() => {
    const sr = j.salaryRange;
    if (!sr?.from && !sr?.to) return null;
    const cur = sr?.currency === "USD" ? "$" : "₹";
    const fmt = (n: number) => n >= 100000 ? `${(n / 100000).toFixed(1)}L` : n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n);
    if (sr.from && sr.to) return `${cur}${fmt(sr.from)} – ${cur}${fmt(sr.to)} / yr`;
    if (sr.from)           return `${cur}${fmt(sr.from)}+ / yr`;
    return null;
  })();

  return (
    <div className="min-h-screen pt-20 pb-16" style={{ background: "var(--bg-base)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5a5a80] hover:text-[#e0e7ff] mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to jobs
        </button>

        {/* ── HEADER CARD ─────────────────────────────────────────────────── */}
        <div
          className="rounded-2xl border border-white/8 p-6 mb-7"
          style={{ background: "var(--bg-card-2)" }}
        >
          {/* Top row: logo + title + actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 mb-5">
            <div className="flex items-start gap-4">
              <CompanyAvatar name={companyName} logoUrl={companyLogo} />
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-display font-bold text-[#f0f0ff] leading-tight mb-1.5">
                  {title}
                </h1>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-[#c0c0e0] mb-3">
                  <Building2 size={13} className="text-[#5a5a80] shrink-0" />
                  {companyName}
                </div>
                {/* Meta chips */}
                <div className="flex flex-wrap gap-2 text-xs">
                  {jobLocation && (
                    <span className="flex items-center gap-1 text-[#a0a0c8]">
                      <MapPin size={11} className="text-[#5a5a80]" />{jobLocation}
                    </span>
                  )}
                  {workMode && (
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/12 border border-indigo-500/25 text-indigo-300 font-medium">
                      {workMode}
                    </span>
                  )}
                  {jobType && (
                    <span className="px-2.5 py-0.5 rounded-full bg-violet-500/12 border border-violet-500/25 text-violet-300 font-medium">
                      {jobType}
                    </span>
                  )}
                  {posted && (
                    <span className="flex items-center gap-1 text-[#5a5a80]">
                      <Clock size={11} />{posted}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <button
                onClick={handleSave}
                disabled={saving}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  saved
                    ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-300"
                    : "bg-white/4 border-white/10 text-[#a0a0c8] hover:border-indigo-500/30 hover:text-[#e0e7ff]"
                }`}
              >
                {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {saved ? "Saved" : "Save"}
              </button>

              <button
                onClick={handleApply}
                disabled={applying || applied}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  applied
                    ? "bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 cursor-default"
                    : "btn-neon"
                }`}
              >
                {applying ? (
                  <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
                ) : applied ? (
                  <><CheckCircle2 size={15} /> Applied</>
                ) : (
                  "Apply Now"
                )}
              </button>
            </div>
          </div>

          {/* Key stats row */}
          {(salaryDisplay || experience !== null || openings || applicants) && (
            <div className="flex flex-wrap gap-4 pt-4 border-t border-white/7 text-xs text-[#a0a0c8]">
              {salaryDisplay && (
                <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                  <DollarSign size={13} />{salaryDisplay}
                </span>
              )}
              {experience !== null && (
                <span className="flex items-center gap-1.5">
                  <Briefcase size={13} className="text-[#5a5a80]" />
                  {experience === 0 ? "Fresher / Any exp" : `${experience}+ yrs exp`}
                </span>
              )}
              {openings && (
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-[#5a5a80]" />
                  {openings} opening{openings !== 1 ? "s" : ""}
                </span>
              )}
              {applicants ? (
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-[#5a5a80]" />
                  {applicants} applicant{applicants !== 1 ? "s" : ""}
                </span>
              ) : null}
            </div>
          )}
        </div>

        {/* ── 2-COLUMN LAYOUT ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: description + match score (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <JobDescription jobData={job} />

            {/* AI Match Score — placed at bottom of job description */}
            <div className="rounded-2xl border border-white/8 p-6" style={{ background: "var(--bg-card-2)" }}>
              <h3 className="font-display font-bold text-[#f0f0ff] text-base flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-yellow-400" />
                AI Match Score & Gap Analysis
              </h3>
              <p className="text-xs text-[#a0a0c8] mb-4 leading-relaxed">
                Compare your profile skills and experience directly against this job requirements to see your match score.
              </p>
              {!matchFetched && (
                <button
                  onClick={handleMatchScore}
                  disabled={matchLoading || !isJobSeeker}
                  className="btn-neon px-6 py-2.5 text-xs flex items-center justify-center gap-2 rounded-xl"
                >
                  <Sparkles size={14} />
                  {matchLoading ? "Analyzing profile fit…" : "Calculate Match Score"}
                </button>
              )}
              {matchError && <p className="text-xs text-rose-400 mt-2">{matchError}</p>}
              {(matchLoading || matchData) && <MatchScoreCard matchData={matchData} loading={matchLoading} />}
            </div>
          </div>

          {/* Right: sidebar (1 col) */}
          <div className="space-y-5">

            {/* Job Overview */}
            <div className="rounded-2xl border border-white/8 p-5" style={{ background: "var(--bg-card-2)" }}>
              <h3 className="font-display font-bold text-[#f0f0ff] text-sm pb-3 border-b border-white/8 mb-4">
                Job Overview
              </h3>
              <div className="space-y-3 text-xs">
                {salaryDisplay && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Salary</span>
                    <span className="font-semibold text-emerald-400">{salaryDisplay}</span>
                  </div>
                )}
                {experience !== null && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Experience</span>
                    <span className="font-semibold text-[#e0e7ff]">{experience === 0 ? "Any" : `${experience}+ yrs`}</span>
                  </div>
                )}
                {jobType && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Job Type</span>
                    <span className="font-semibold text-[#e0e7ff]">{jobType}</span>
                  </div>
                )}
                {workMode && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Work Mode</span>
                    <span className="font-semibold text-[#e0e7ff]">{workMode}</span>
                  </div>
                )}
                {openings && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Openings</span>
                    <span className="font-semibold text-[#e0e7ff]">{openings}</span>
                  </div>
                )}
                {applicants ? (
                  <div className="flex justify-between items-center">
                    <span className="text-[#5a5a80]">Applicants</span>
                    <span className="font-semibold text-indigo-300">{applicants}</span>
                  </div>
                ) : null}
              </div>
              <div className="pt-4 border-t border-white/7 mt-4">
                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-white/8 bg-white/3 text-xs font-semibold text-[#a0a0c8] hover:text-[#e0e7ff] hover:border-indigo-500/30 transition-all"
                >
                  <Share2 size={13} />
                  Share this Job
                </button>
              </div>
            </div>

            {/* Verified recruiter */}
            <div
              className="rounded-2xl border border-emerald-500/20 p-5"
              style={{ background: "rgba(16,185,129,0.04)" }}
            >
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs mb-2">
                <ShieldCheck size={15} />
                {isExternal ? "Aggregated Listing" : "Verified Recruiter"}
              </div>
              <p className="text-xs text-[#a0a0c8] leading-relaxed">
                {isExternal
                  ? `This listing was sourced from an external job board. Applications are managed by ${companyName}.`
                  : `Direct listing from ${companyName}. Your application goes straight to the hiring manager.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
