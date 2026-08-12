import React, { useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userService } from "../../services/userService";
import MatchScoreCard from "./MatchScoreCard";
import Dialogbox from "../Dialogbox";
import CompanyLogo from "../ui/CompanyLogo";
import { Clipboard } from "lucide-react";
import { formatSalary } from "../../utils/formatSalary";

const TYPE_STYLES = {
  "Full-time":  "bg-blue-50 text-blue-600",
  "Part-time":  "bg-yellow-50 text-yellow-700",
  "Internship": "bg-purple-50 text-purple-600",
  "Freelance":  "bg-green-50 text-green-700",
};
const MODE_STYLES = {
  "Remote": "bg-emerald-50 text-emerald-600",
  "Hybrid": "bg-orange-50 text-orange-600",
  "Onsite": "bg-gray-100 text-gray-600",
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const d = Math.floor(diff / 86400000);
  if (d < 1)  return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30)  return `${d} days ago`;
  return `${Math.floor(d / 30)} months ago`;
}

export default function JobDetailsCard({ jobData }) {
  const { userData } = useSelector((s) => s.auth);
  // toast from react-hot-toast
  const navigate     = useNavigate();
  const isLoggedIn   = !!userData;
  const isJobSeeker  = userData?.role === "jobSeeker";
  const isEmployer   = userData?.role === "employer";

  const {
    title, salaryRange, location, employer, experience,
    type, workMode, skills, numberOfOpenings, numberOfApplicants,
    isExternal, sourceUrl, source,
  } = jobData;

const salary = formatSalary(salaryRange);

  const [dialog,       setDialog]       = useState({ isOpen: false, title: "", message: "", buttonText: "" });
  const [saving,       setSaving]       = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [applying,     setApplying]     = useState(false);
  const [applied,      setApplied]      = useState(false);
  const [matchData,    setMatchData]    = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchFetched, setMatchFetched] = useState(false);
  const [matchError,   setMatchError]   = useState("");

  useEffect(() => {
    if (!jobData?._id || !userData?.userProfile) return;

    // Check applied status
    const apps = userData.userProfile.applications ?? [];
    const alreadyApplied = apps.some((app) => {
      const appId = typeof app === "object" ? app._id || app.id || app.job : String(app);
      return String(appId) === String(jobData._id);
    });
    setApplied(alreadyApplied);

    // Check saved status
    const savedJobs = userData.userProfile.savedJobs ?? [];
    const alreadySaved = savedJobs.some((s) => {
      const sId = typeof s === "object" ? s._id || s.id : String(s);
      return String(sId) === String(jobData._id);
    });
    setSaved(alreadySaved);
  }, [jobData?._id, userData]);

  const showDialog = (title, message) =>
    setDialog({ isOpen: true, title, message, buttonText: "Got it" });

  const saveJob = async () => {
    if (!isLoggedIn) { navigate("/login"); return; }
    if (!jobData._id) return;
    if (saved) return; // already saved, ignore repeat clicks
    setSaving(true);
    try {
      await userService.saveJob(jobData._id);
      setSaved(true);
      showDialog("Saved!", "Job saved to your list.");
    } catch (err) {
      if (err?.message === "Job is already saved") {
        setSaved(true); // mark as saved if already saved
      }
      showDialog(
        err?.message === "Job is already saved" ? "Already Saved" : "Error",
        err?.message || "Something went wrong"
      );
    }
    setSaving(false);
  };

  const applyForJob = async () => {
    if (!isLoggedIn) { navigate("/login"); return; }
    if (!jobData._id || applied) return;
    setApplying(true);
    try {
      await userService.applyForJob(jobData._id);
      setApplied(true);
      showDialog(
        "Application Sent!",
        isExternal
          ? "Your profile has been recorded for this role."
          : "Your profile has been shared with the recruiter."
      );
    } catch (err) {
      if (err?.message?.includes("already")) {
        setApplied(true);
      }
      showDialog(
        err?.message === "Job has already been applied for" || err?.message?.includes("already") ? "Already Applied" : "Error",
        err?.message || "Something went wrong"
      );
    }
    setApplying(false);
  };

  const fetchMatchScore = async () => {
    if (!isJobSeeker) return; // extra guard — button should already be hidden
    if (matchFetched || matchLoading) return;
    setMatchLoading(true);
    try {
      const res = await userService.getJobMatchScore(jobData._id, !!isExternal);
      setMatchData(res.data);
      setMatchFetched(true);
    } catch (err) {
      const msg = err?.message || "Failed to generate match score.";
      setMatchError(msg.includes("API") || msg.includes("generate")
        ? "AI service unavailable. Please check your Gemini API key."
        : msg);
    }
    setMatchLoading(false);
  };

  return (
    <>
      <Toaster />
      <div className="bg-[#1E293B] rounded-2xl border border-white/12 shadow-xl overflow-hidden text-white">
      {/* Header band */}
      <div className="bg-[#0F172A] border-b border-white/10 px-6 pt-6 pb-10">
        <div className="flex items-start gap-4">
          <CompanyLogo
            companyName={employer?.userProfile?.companyName}
            logoUrl={employer?.userProfile?.companyLogo}
            size="lg"
            className="border-2 border-white/20 shadow-md"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white leading-tight">{title || "Job Title"}</h1>
            <p className="text-white/80 text-sm mt-1 font-medium">
              {employer?.userProfile?.companyName || "Company"}
            </p>
            <div className="flex items-center gap-2 text-xs text-white mt-2 bg-white/10 backdrop-blur-sm w-fit px-3 py-1 rounded-lg border border-white/20">
              <span className="font-medium">Job ID: <code className="font-mono bg-white/20 px-1.5 py-0.5 rounded text-white font-bold">{jobData._id}</code></span>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    await navigator.clipboard.writeText(jobData._id);
                    toast.success('Job ID copied!');
                  } catch (err) { console.error('Copy failed', err); }
                }}
                className="p-1 hover:bg-white/20 rounded transition-colors text-white"
                title="Copy Job ID"
                aria-label="Copy Job ID"
              >
                <Clipboard size={14} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {type && (
                <span className="text-xs bg-[#F59E0B]/15 border border-[#F59E0B]/30 text-[#F59E0B] px-2.5 py-0.5 rounded-full font-semibold">{type}</span>
              )}
              {workMode && (
                <span className="text-xs bg-white/10 border border-white/20 text-white px-2.5 py-0.5 rounded-full font-medium">{workMode}</span>
              )}
              {isExternal && (
                <span className="text-xs bg-white/10 border border-white/20 text-white px-2.5 py-0.5 rounded-full font-medium capitalize">
                  {source || "External"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info cards */}
      <div className="px-6 -mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: "fa-indian-rupee-sign", label: "Salary",     value: salary },
          { icon: "fa-location-dot",      label: "Location",   value: location || "Not specified" },
          { icon: "fa-briefcase",         label: "Experience", value: experience ? `${experience} yrs` : "Any" },
          { icon: "fa-clock",             label: "Posted",     value: jobData.datePosted ? timeAgo(jobData.datePosted) : "—" },
        ].map((item) => (
          <div key={item.label} className="bg-[#0F172A] rounded-xl border border-white/12 shadow-sm p-3 text-center">
            <i className={`fa-solid ${item.icon} text-[#F59E0B] text-sm mb-1`} />
            <p className="text-xs text-white/60">{item.label}</p>
            <p className="text-xs font-semibold text-white truncate mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {/* Stats row */}
        {!isExternal && (
          <div className="flex gap-6 text-sm text-white/70 mb-5 pb-5 border-b border-white/10">
            <span><b className="text-white">{numberOfOpenings ?? "—"}</b> Openings</span>
            <span><b className="text-white">{numberOfApplicants ?? "—"}</b> Applicants</span>
          </div>
        )}
        {isExternal && (
          <div className="mb-5 pb-5 border-b border-white/10">
            <span className="text-xs text-white/70">
              <i className="fa-solid fa-circle-info mr-1 text-[#F59E0B]" />
              Apply via the form below — your profile will be recorded for this role.
            </span>
          </div>
        )}

        {/* Skills */}
        {skills?.length > 0 && (
          <div className="mb-5">
            <p className="text-sm font-semibold text-white mb-2">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {skills.map((s, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-[#0F172A] border border-white/15 text-white font-medium">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mt-2">

          {/* Apply button */}
          <button
            onClick={applyForJob}
            disabled={isEmployer || applying || applied}
            className={`btn px-8 font-bold ${
              isEmployer
                ? "bg-[#0F172A] text-white/40 border border-white/10 cursor-not-allowed"
                : applied
                ? "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40 cursor-default"
                : "bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] border-0"
            }`}
          >
            {applying
              ? <><span className="loading loading-spinner loading-xs" /> Applying…</>
              : applied
              ? <><i className="fa-solid fa-check mr-1.5 text-xs text-[#F59E0B]" /> Applied</>
              : !isLoggedIn
              ? <><i className="fa-solid fa-lock mr-1.5 text-xs" /> Login to Apply</>
              : "Apply Now"
            }
          </button>

          {/* Save button — only for internal jobs */}
          {!isExternal && (
            <button
              onClick={saveJob}
              disabled={isEmployer || saving || saved}
              className={`btn gap-2 ${
                isEmployer
                  ? "bg-[#0F172A] text-white/40 border border-white/10 cursor-not-allowed"
                  : saved
                  ? "bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B] cursor-default font-semibold"
                  : "bg-[#0F172A] text-white border border-white/20 hover:border-[#F59E0B] hover:text-[#F59E0B]"
              }`}
            >
              {saving
                ? <span className="loading loading-spinner loading-xs" />
                : saved
                ? <i className="fa-solid fa-bookmark text-[#F59E0B]" />
                : <i className="fa-regular fa-bookmark" />
              }
              {!isLoggedIn ? "Login to Save" : saved ? "Saved" : "Save"}
            </button>
          )}

          {/* AI Match Score — only for logged-in job seekers */}
          {isJobSeeker && (
            <button
              onClick={fetchMatchScore}
              disabled={matchLoading || matchFetched}
              className={`btn gap-2 border font-medium ${
                matchFetched
                  ? "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]"
                  : "bg-[#0F172A] text-[#F59E0B] border-[#F59E0B]/40 hover:bg-[#F59E0B]/10"
              }`}
            >
              {matchLoading
                ? <><span className="loading loading-spinner loading-xs" /> Analyzing…</>
                : matchFetched
                ? <><i className="fa-solid fa-check-circle" /> Analyzed</>
                : <><i className="fa-solid fa-wand-magic-sparkles" /> Match Score</>
              }
            </button>
          )}
        </div>

        {/* Context messages */}
        {isEmployer && (
          <p className="text-xs text-[#F59E0B] mt-3 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation" />
            Employers cannot apply or save jobs. Switch to a job seeker account to apply.
          </p>
        )}
        {!isLoggedIn && (
          <p className="text-xs text-white/60 mt-3 flex items-center gap-1.5">
            <i className="fa-solid fa-circle-info" />
            <span>
              <a href="/login" className="text-[#F59E0B] font-medium underline">Sign in</a> or{" "}
              <a href="/signup" className="text-[#F59E0B] font-medium underline">create an account</a>{" "}
              to apply and save jobs.
            </span>
          </p>
        )}

        {/* Match score error */}
        {isJobSeeker && matchError && (
          <div className="mt-3 alert alert-error py-2 text-xs bg-[#0F172A] border border-[#F59E0B]/30 text-white">
            <i className="fa-solid fa-circle-xmark text-[#F59E0B]" /> {matchError}
          </div>
        )}

        {/* Match score panel */}
        {isJobSeeker && (matchLoading || matchData) && (
          <div className="mt-5">
            <MatchScoreCard matchData={matchData} loading={matchLoading} />
          </div>
        )}
      </div>

      <Dialogbox
        isOpen={dialog.isOpen}
        setIsOpen={(v) => setDialog((d) => ({ ...d, isOpen: v }))}
        title={dialog.title}
        message={dialog.message}
        buttonText={dialog.buttonText}
      />
    </div>
    </>
  );
}
