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
    <div className="p-5 space-y-8 bg-[#1E293B] text-white">
      {/* ── ATS Resume Score ─────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[#0F172A] border border-white/10 flex items-center justify-center">
            <i className="fa-solid fa-file-check text-[#F59E0B]" />
          </div>
          <div>
            <h3 className="font-bold text-white">ATS Resume Score</h3>
            <p className="text-xs text-white/70">See how your profile scores against ATS systems.</p>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-white/15 p-1 bg-[#0F172A] w-fit mb-4">
          {["general", "job"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition ${
                mode === m ? "bg-[#F59E0B] text-[#0F172A] font-bold shadow-sm" : "text-white/60 hover:text-white"
              }`}
            >
              {m === "general" ? "General Score" : "Job-Specific Score"}
            </button>
          ))}
        </div>

        {/* Job ID input for job-specific */}
        {mode === "job" && (
          <div className="bg-[#0F172A] rounded-xl border border-white/15 p-4 mb-4 space-y-3">
            <p className="text-xs font-medium text-white/80">
              Paste the Job ID from the job details page to score your resume against it.
            </p>
            <div className="form-control">
              <label className="label pb-1"><span className="label-text text-xs text-white">Job ID</span></label>
              <input
                type="text"
                value={jobId}
                onChange={(e) => setJobId(e.target.value.trim())}
                placeholder="e.g. 64f3a2b1c3d4e5f6a7b8c9d0"
                className="w-full px-3 py-2 bg-[#1E293B] border border-white/15 text-white placeholder-white/40 rounded-xl text-xs font-mono outline-none focus:border-[#F59E0B]"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox accent-[#F59E0B] checkbox-xs"
                checked={isExternal}
                onChange={(e) => setIsExternal(e.target.checked)}
              />
              <span className="text-xs text-white/80">This is an external job (from job boards)</span>
            </label>
          </div>
        )}

        {atsError && (
          <div className="alert alert-error py-2 text-xs mb-4 bg-[#0F172A] border border-[#F59E0B]/30 text-white">
            <i className="fa-solid fa-circle-xmark text-[#F59E0B]" />{atsError}
          </div>
        )}

        <button
          onClick={runATSScore}
          disabled={atsLoading || (mode === "job" && !jobId)}
          className="btn-neon px-5 py-2 text-xs flex items-center gap-2 mb-4 font-bold"
        >
          {atsLoading
            ? <><span className="loading loading-spinner loading-xs" /> Analyzing…</>
            : <span>Score My Resume</span>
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

      <div className="border-t border-white/10" />

      {/* ── Profile Gap Analysis ────────────────────────────── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[#0F172A] border border-white/10 flex items-center justify-center">
            <i className="fa-solid fa-route text-[#F59E0B]" />
          </div>
          <div>
            <h3 className="font-bold text-white">Profile Gap Analysis</h3>
            <p className="text-xs text-white/70">AI-powered career roadmap based on your skills and experience.</p>
          </div>
        </div>

        {gapError && (
          <div className="alert alert-error py-2 text-xs mb-4 bg-[#0F172A] border border-[#F59E0B]/30 text-white">
            <i className="fa-solid fa-circle-xmark text-[#F59E0B]" />{gapError}
          </div>
        )}

        <button
          onClick={runGapAnalysis}
          disabled={gapLoading}
          className="btn-neon px-5 py-2 text-xs flex items-center gap-2 mb-4 font-bold"
        >
          {gapLoading
            ? <><span className="loading loading-spinner loading-xs" /> Analyzing…</>
            : <span>Analyse My Profile</span>}
        </button>

        {(gapLoading || gapData) && (
          <ProfileGapCard data={gapData} loading={gapLoading} />
        )}
      </div>
    </div>
  );
}