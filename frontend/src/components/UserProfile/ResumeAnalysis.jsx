import React, { useState } from "react";
import { userService } from "../../services/userService";
import ATSScoreCard from "./ATSScoreCard";
import ProfileGapCard from "./ProfileGapCard";

export default function ResumeAnalysis() {
  // ATS state
  const [atsData,    setAtsData]    = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsError,   setAtsError]   = useState("");

  // Gap analysis state
  const [gapData,    setGapData]    = useState(null);
  const [gapLoading, setGapLoading] = useState(false);
  const [gapError,   setGapError]   = useState("");

  // Score mode toggle
  const [mode, setMode] = useState("general"); // "general" | "job"
  const [jobId, setJobId] = useState("");
  const [isExternal, setIsExternal] = useState(false);

  const runATSScore = async () => {
    setAtsError("");
    setAtsData(null);
    setAtsLoading(true);
    try {
      const payload = mode === "job" && jobId
        ? { jobId, isExternal }
        : {};
      const res = await userService.scoreResume(payload);
      if (!res?.data) throw new Error(res?.message || "Scoring failed");
      setAtsData(res.data);
    } catch (err) {
      const msg = err?.message || "Failed to score resume. Please try again.";
      const isQuota = msg.includes("credits") || msg.includes("quota") || err?.statusCode === 429;
      setAtsError(isQuota
        ? "You've used all your AI credits. Ask your admin to reset limits, or wait for the daily reset."
        : msg);
    }
    setAtsLoading(false);
  };

  const runGapAnalysis = async () => {
    setGapError("");
    setGapData(null);
    setGapLoading(true);
    try {
      const res = await userService.getProfileGapAnalysis();
      if (!res?.data) throw new Error(res?.message || "Analysis failed");
      setGapData(res.data);
    } catch (err) {
      const msg = err?.message || "Failed to run gap analysis. Please try again.";
      const isQuota = msg.includes("credits") || msg.includes("quota") || err?.statusCode === 429;
      setGapError(isQuota
        ? "You've used all your AI credits. Ask your admin to reset limits, or wait for the daily reset."
        : msg);
    }
    setGapLoading(false);
  };

  return (
    <div className="p-5 space-y-8">
      {/* ── ATS Resume Score ─────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
            <i className="fa-solid fa-file-check text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">ATS Resume Score</h3>
            <p className="text-xs text-gray-400">See how your profile scores against ATS systems.</p>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-base-300 p-1 bg-base-100 w-fit mb-4">
          {["general", "job"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition ${
                mode === m ? "bg-primary text-white shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {m === "general" ? "General Score" : "Job-Specific Score"}
            </button>
          ))}
        </div>

        {/* Job ID input for job-specific */}
        {mode === "job" && (
          <div className="bg-base-100 rounded-xl border border-base-200 p-4 mb-4 space-y-3">
            <p className="text-xs font-medium text-gray-600">
              Paste the Job ID from the job details page to score your resume against it.
            </p>
            <div className="form-control">
              <label className="label pb-1"><span className="label-text text-xs">Job ID</span></label>
              <input
                type="text"
                value={jobId}
                onChange={(e) => setJobId(e.target.value.trim())}
                placeholder="e.g. 64f3a2b1c3d4e5f6a7b8c9d0"
                className="input input-bordered input-sm w-full font-mono"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-xs"
                checked={isExternal}
                onChange={(e) => setIsExternal(e.target.checked)}
              />
              <span className="text-xs text-gray-600">This is an external job (from job boards)</span>
            </label>
          </div>
        )}

        {atsError && (
          <div className="alert alert-error py-2 text-xs mb-4">
            <i className="fa-solid fa-circle-xmark" />{atsError}
          </div>
        )}

        <button
          onClick={runATSScore}
          disabled={atsLoading || (mode === "job" && !jobId)}
          className="btn btn-sm gap-2 mb-4"
          style={{ background: "linear-gradient(135deg,#7c3aed,#9333ea)", color: "#fff", border: "none" }}
        >
          {atsLoading
            ? <><span className="loading loading-spinner loading-xs" /> Analyzing…</>
            : <><i className="fa-solid fa-wand-magic-sparkles" /> Score My Resume</>
          }
        </button>

        {(atsLoading || atsData) && (
          <ATSScoreCard
            data={atsData}
            loading={atsLoading}
            jobTitle={atsData?.jobMatch?.jobTitle}
          />
        )}
      </div>

      <div className="divider" />

      {/* ── Profile Gap Analysis ────────────────────────────── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
            <i className="fa-solid fa-route text-emerald-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Profile Gap Analysis</h3>
            <p className="text-xs text-gray-400">AI-powered career roadmap based on your skills and experience.</p>
          </div>
        </div>

        {gapError && (
          <div className="alert alert-error py-2 text-xs mb-4">
            <i className="fa-solid fa-circle-xmark" />{gapError}
          </div>
        )}

        <button
          onClick={runGapAnalysis}
          disabled={gapLoading}
          className="btn btn-sm gap-2 mb-4"
          style={{ background: "linear-gradient(135deg,#059669,#0d9488)", color: "#fff", border: "none" }}
        >
          {gapLoading
            ? <><span className="loading loading-spinner loading-xs" /> Analyzing…</>
            : <><i className="fa-solid fa-chart-line" /> Analyse My Profile</>
          }
        </button>

        {(gapLoading || gapData) && (
          <ProfileGapCard data={gapData} loading={gapLoading} />
        )}
      </div>
    </div>
  );
}
