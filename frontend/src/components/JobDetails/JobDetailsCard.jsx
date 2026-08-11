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
  const [matchData,    setMatchData]    = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchFetched, setMatchFetched] = useState(false);
  const [matchError,  setMatchError]   = useState("");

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
    if (!jobData._id) return;
    setApplying(true);
    try {
      await userService.applyForJob(jobData._id);
      showDialog(
        "Application Sent!",
        isExternal
          ? "Your profile has been recorded for this role."
          : "Your profile has been shared with the recruiter."
      );
    } catch (err) {
      showDialog(
        err?.message === "Job has already been applied for" ? "Already Applied" : "Error",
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

  return (<>
      <Toaster />
    <div className="bg-white rounded-2xl border border-base-200 shadow-sm overflow-hidden">
      {/* Header band */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 pt-6 pb-10">
        <div className="flex items-start gap-4">
          <CompanyLogo
            companyName={employer?.userProfile?.companyName}
            logoUrl={employer?.userProfile?.companyLogo}
            size="lg"
            className="border-2 border-white/30 shadow-md"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white leading-tight">{title || "Job Title"}</h1>
            <p className="text-blue-100 text-sm mt-1 font-medium">
              {employer?.userProfile?.companyName || "Company"}
            </p>
            <div className="flex items-center gap-2 text-xs text-white/90 mt-2 bg-white/10 backdrop-blur-sm w-fit px-3 py-1 rounded-lg border border-white/20">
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
                <span className="text-xs bg-white/20 text-white px-2.5 py-0.5 rounded-full font-medium">{type}</span>
              )}
              {workMode && (
                <span className="text-xs bg-white/20 text-white px-2.5 py-0.5 rounded-full font-medium">{workMode}</span>
              )}
              {isExternal && (
                <span className="text-xs bg-white/20 text-white px-2.5 py-0.5 rounded-full font-medium capitalize">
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
          <div key={item.label} className="bg-white rounded-xl border border-base-200 shadow-sm p-3 text-center">
            <i className={`fa-solid ${item.icon} text-primary text-sm mb-1`} />
            <p className="text-xs text-gray-400">{item.label}</p>
            <p className="text-xs font-semibold text-gray-800 truncate mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {/* Stats row */}
        {!isExternal && (
          <div className="flex gap-6 text-sm text-gray-500 mb-5 pb-5 border-b border-base-200">
            <span><b className="text-gray-800">{numberOfOpenings ?? "—"}</b> Openings</span>
            <span><b className="text-gray-800">{numberOfApplicants ?? "—"}</b> Applicants</span>
          </div>
        )}
        {isExternal && (
          <div className="mb-5 pb-5 border-b border-base-200">
            <span className="text-xs text-gray-500">
              <i className="fa-solid fa-circle-info mr-1" />
              Apply via the form below — your profile will be recorded for this role.
            </span>
          </div>
        )}

        {/* Skills */}
        {skills?.length > 0 && (
          <div className="mb-5">
            <p className="text-sm font-semibold text-gray-700 mb-2">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {skills.map((s, i) => (
                <span key={i} className="badge badge-outline text-gray-600 text-xs">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mt-2">

          {/* Apply button */}
          <button
            onClick={applyForJob}
            disabled={isEmployer || applying}
            className={`btn px-8 font-semibold ${
              isEmployer
                ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white border-0"
            }`}
          >
            {applying
              ? <><span className="loading loading-spinner loading-xs" /> Applying…</>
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
                  ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                  : saved
                  ? "bg-blue-50 text-blue-600 border border-blue-300 cursor-default"
                  : "bg-white text-blue-600 border border-blue-300 hover:bg-blue-50"
              }`}
            >
              {saving
                ? <span className="loading loading-spinner loading-xs" />
                : saved
                ? <i className="fa-solid fa-bookmark" />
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
                  ? "bg-purple-50 text-purple-600 border-purple-200"
                  : "bg-white text-purple-600 border-purple-300 hover:bg-purple-50"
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
          <p className="text-xs text-amber-600 mt-3 flex items-center gap-1.5">
            <i className="fa-solid fa-triangle-exclamation" />
            Employers cannot apply or save jobs. Switch to a job seeker account to apply.
          </p>
        )}
        {!isLoggedIn && (
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
            <i className="fa-solid fa-circle-info" />
            <span>
              <a href="/login" className="text-primary font-medium underline">Sign in</a> or{" "}
              <a href="/signup" className="text-primary font-medium underline">create an account</a>{" "}
              to apply and save jobs.
            </span>
          </p>
        )}

        {/* Match score error */}
        {isJobSeeker && matchError && (
          <div className="mt-3 alert alert-error py-2 text-xs">
            <i className="fa-solid fa-circle-xmark" /> {matchError}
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
