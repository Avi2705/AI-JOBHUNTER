import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userService } from "../../services/userService";
import MatchScoreCard from "./MatchScoreCard";
import Dialogbox from "../Dialogbox";

const DEFAULT_LOGO = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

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
  const navigate     = useNavigate();
  const isLoggedIn   = !!userData;
  const isJobSeeker  = userData?.role === "jobSeeker";
  const isEmployer   = userData?.role === "employer";

  const {
    title, salaryRange, location, employer, experience,
    type, workMode, skills, numberOfOpenings, numberOfApplicants,
    isExternal, sourceUrl, source,
  } = jobData;

  const salary = salaryRange?.from && salaryRange?.to
    ? `₹${(salaryRange.from / 100000).toFixed(1)}L – ₹${(salaryRange.to / 100000).toFixed(1)}L / yr`
    : "Not Disclosed";

  const [dialog,       setDialog]       = useState({ isOpen: false, title: "", message: "", buttonText: "" });
  const [saving,       setSaving]       = useState(false);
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
    setSaving(true);
    try {
      await userService.saveJob(jobData._id);
      showDialog("Saved!", "Job saved to your list.");
    } catch (err) {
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

  return (
    <div className="bg-white rounded-2xl border border-base-200 shadow-sm overflow-hidden">
      {/* Header band */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 pt-6 pb-10">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-xl bg-white border-2 border-white/30 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
            <img
              src={employer?.userProfile?.companyLogo || DEFAULT_LOGO}
              alt="logo"
              className="w-14 h-14 object-contain"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white leading-tight">{title || "Job Title"}</h1>
            <p className="text-blue-100 text-sm mt-1 font-medium">
              {employer?.userProfile?.companyName || "Company"}
            </p>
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
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline text-xs ml-auto">
                <i className="fa-solid fa-arrow-up-right-from-square text-xs" /> Source
              </a>
            )}
          </div>
        )}
        {isExternal && sourceUrl && (
          <div className="mb-5 pb-5 border-b border-base-200">
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-primary hover:underline text-sm">
              <i className="fa-solid fa-arrow-up-right-from-square text-xs" />
              View original posting on {source}
            </a>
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
              disabled={isEmployer || saving}
              className={`btn gap-2 ${
                isEmployer
                  ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                  : "bg-white text-blue-600 border border-blue-300 hover:bg-blue-50"
              }`}
            >
              {saving
                ? <span className="loading loading-spinner loading-xs" />
                : <i className="fa-regular fa-bookmark" />
              }
              {!isLoggedIn ? "Login to Save" : "Save"}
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
  );
}
