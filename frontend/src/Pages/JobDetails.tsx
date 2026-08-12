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

import CompanyLogo from "../components/ui/CompanyLogo";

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

  // Check applied & saved status
  useEffect(() => {
    if (!job?._id || !userData?.userProfile) return;

    // Check applied status
    const apps = userData.userProfile.applications ?? [];
    const alreadyApplied = apps.some((app: any) => {
      const appId = typeof app === "object" ? app._id || app.id || app.job : String(app);
      return String(appId) === String(job._id);
    });
    setApplied(alreadyApplied);

    // Check saved status
    const savedJobs = userData.userProfile.savedJobs ?? [];
    const alreadySaved = savedJobs.some((s: any) => {
      const sId = typeof s === "object" ? s._id || s.id : String(s);
      return String(sId) === String(job._id);
    });
    setSaved(alreadySaved);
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
      <div className="min-h-screen pt-24 pb-16 px-4 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-4">
          {[1,2,3].map(i => <JobCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center bg-[#0F172A]">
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
    <div className="min-h-screen pt-20 pb-16 bg-[#FFFFFF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#EA580C] mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to jobs
        </button>

        {/* ── HEADER CARD ─────────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-slate-200 p-6 mb-7 bg-[#FFFFFF] shadow-sm">
          {/* Top row: logo + title + actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 mb-5">
            <div className="flex items-start gap-4">
              <CompanyLogo companyName={companyName} logoUrl={companyLogo} size="xl" />
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] leading-tight mb-2">
                  {title}
                </h1>
                <div className="flex items-center gap-1.5 text-[17px] font-semibold text-[#334155] mb-4">
                  <Building2 size={15} className="text-[#EA580C] shrink-0" />
                  {companyName}
                </div>
                {/* Meta chips */}
                <div className="flex flex-wrap gap-2 text-[14px]">
                  {jobLocation && (
                    <span className="flex items-center gap-1 text-[#475569]">
                      <MapPin size={11} className="text-[#64748B]" />{jobLocation}
                    </span>
                  )}
                  {workMode && (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[#0F172A] font-medium">
                      {workMode}
                    </span>
                  )}
                  {jobType && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] font-semibold">
                      {jobType}
                    </span>
                  )}
                  {posted && (
                    <span className="flex items-center gap-1 text-[#64748B]">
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
                    ? "bg-[#F59E0B]/15 border-[#F59E0B] text-[#EA580C]"
                    : "bg-slate-100 border-slate-200 text-[#0F172A] hover:border-[#F59E0B] hover:text-[#EA580C]"
                }`}
              >
                {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {saved ? "Saved" : "Save"}
              </button>

              <button
                onClick={handleApply}
                disabled={applying || applied}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  applied
                    ? "bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#EA580C] cursor-default"
                    : "btn-neon"
                }`}
              >
                {applying ? (
                  <><span className="w-3.5 h-3.5 border-2 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> Submitting…</>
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
            <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-100 text-xs text-[#334155]">
              {salaryDisplay && (
                <span className="flex items-center gap-1.5 font-bold text-[#EA580C]">
                  <DollarSign size={13} />{salaryDisplay}
                </span>
              )}
              {experience !== null && (
                <span className="flex items-center gap-1.5">
                  <Briefcase size={13} className="text-[#64748B]" />
                  {experience === 0 ? "Fresher / Any exp" : `${experience}+ yrs exp`}
                </span>
              )}
              {openings && (
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-[#64748B]" />
                  {openings} opening{openings !== 1 ? "s" : ""}
                </span>
              )}
              {applicants ? (
                <span className="flex items-center gap-1.5">
                  <Users size={13} className="text-[#64748B]" />
                  {applicants} applicant{applicants !== 1 ? "s" : ""}
                </span>
              ) : null}
            </div>
          )}
        </div>

        {/* ── 2-COLUMN LAYOUT ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* Left Column (70%): Description + AI Match */}
          <div className="lg:col-span-2 space-y-6">
            <JobDescription jobData={job} />

            {/* AI Match Score Card */}
            <div className="rounded-2xl border border-slate-200 p-6 bg-[#FFFFFF] shadow-sm">
              <h3 className="font-display font-bold text-[#0F172A] text-base flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-[#EA580C]" />
                AI Match Score & Gap Analysis
              </h3>
              <p className="text-xs text-[#64748B] mb-4 leading-relaxed">
                Compare your profile skills and experience directly against this job requirements to see your match score.
              </p>
              {!matchFetched && (
                <button
                  onClick={handleMatchScore}
                  disabled={matchLoading || !isJobSeeker}
                  className="btn-neon px-6 py-2.5 text-xs flex items-center justify-center gap-2 rounded-xl font-bold"
                >
                  <Sparkles size={14} />
                  {matchLoading ? "Analyzing profile fit…" : "Calculate Match Score"}
                </button>
              )}
              {matchError && <p className="text-xs text-rose-500 mt-2">{matchError}</p>}
              {(matchLoading || matchData) && <MatchScoreCard matchData={matchData} loading={matchLoading} />}
            </div>
          </div>

          {/* Right Column (30% Sticky Sidebar): Job Overview & Quick Actions */}
          <div className="lg:sticky lg:top-24 space-y-5">

            {/* Job Overview Card */}
            <div className="rounded-2xl border border-slate-200 p-5 bg-[#FFFFFF] shadow-sm">
              <h3 className="font-display font-bold text-[#0F172A] text-[17px] pb-3 border-b border-slate-100 mb-4 flex items-center justify-between">
                <span>Job Overview</span>
                {posted && <span className="text-[14px] text-[#64748B] font-normal">{posted}</span>}
              </h3>
              <div className="space-y-3.5 text-[14px]">
                {salaryDisplay && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Salary</span>
                    <span className="font-bold text-[#EA580C]">{salaryDisplay}</span>
                  </div>
                )}
                {experience !== null && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Experience</span>
                    <span className="font-semibold text-[#0F172A]">{experience === 0 ? "Any" : `${experience}+ yrs`}</span>
                  </div>
                )}
                {jobType && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Job Type</span>
                    <span className="font-semibold text-[#0F172A]">{jobType}</span>
                  </div>
                )}
                {workMode && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Work Mode</span>
                    <span className="font-semibold text-[#0F172A]">{workMode}</span>
                  </div>
                )}
                {jobLocation && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Location</span>
                    <span className="font-semibold text-[#0F172A] truncate max-w-[150px]">{jobLocation}</span>
                  </div>
                )}
                {openings && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Openings</span>
                    <span className="font-semibold text-[#0F172A]">{openings}</span>
                  </div>
                )}
                {applicants ? (
                  <div className="flex justify-between items-center">
                    <span className="text-[#64748B]">Applicants</span>
                    <span className="font-semibold text-[#EA580C]">{applicants}</span>
                  </div>
                ) : null}
              </div>

              {/* Sidebar Quick Apply & Share Buttons */}
              <div className="pt-4 border-t border-slate-100 mt-4 space-y-2.5">
                <button
                  onClick={handleApply}
                  disabled={applying || applied}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-[15px] font-bold transition-all ${
                    applied
                      ? "bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#EA580C] cursor-default"
                      : "btn-neon"
                  }`}
                >
                  {applying ? (
                    <><span className="w-3.5 h-3.5 border-2 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> Submitting…</>
                  ) : applied ? (
                    <><CheckCircle2 size={14} /> Applied</>
                  ) : (
                    "Apply Now"
                  )}
                </button>

                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 bg-slate-100 text-[14px] font-semibold text-[#0F172A] hover:text-[#EA580C] hover:border-[#F59E0B] transition-all"
                >
                  <Share2 size={15} />
                  Share Job
                </button>
              </div>
            </div>

            {/* Recruiter / Listing Verification Card */}
            <div className="rounded-2xl border border-slate-200 p-5 bg-[#FFFFFF] shadow-sm">
              <div className="flex items-center gap-2 text-[#EA580C] font-semibold text-xs mb-2">
                <ShieldCheck size={15} />
                {isExternal ? "Aggregated Listing" : "Verified Recruiter"}
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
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
