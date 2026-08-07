import React, { useEffect, useState } from "react";
import ApplicantsCard from "./ApplicantsCard";
import { companyService } from "../../services/companyService";

const SKELETON = Array(2).fill(null);

export default function Shortlisted() {
  const [candidates, setCandidates] = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  useEffect(() => { fetchShortlisted(); }, []);

  const fetchShortlisted = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await companyService.getShortListedCandidates();
      setCandidates(res.data || []);
    } catch (e) {
      setError(e?.message || "Failed to load shortlisted candidates.");
    }
    setLoading(false);
  };

  return (
    <div className="p-5 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Shortlisted Candidates</h2>
          <p className="text-xs text-gray-400 mt-0.5">Candidates you've moved forward</p>
        </div>
        <div className="flex items-center gap-3">
          {!loading && (
            <span className="badge badge-success badge-outline text-xs">
              {candidates.length} shortlisted
            </span>
          )}
          <button onClick={fetchShortlisted} disabled={loading}
            className="btn btn-ghost btn-xs gap-1.5 text-gray-500">
            <i className={`fa-solid fa-rotate text-xs ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error py-2 text-sm mb-4">
          <i className="fa-solid fa-circle-xmark" />{error}
        </div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="space-y-4">
          {SKELETON.map((_, i) => (
            <div key={i} className="bg-white border border-base-200 rounded-2xl p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-base-300 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-base-300 rounded w-1/3" />
                  <div className="h-3 bg-base-300 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && candidates.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-base-200 rounded-2xl">
          <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mb-4">
            <i className="fa-solid fa-bookmark text-gray-400 text-2xl" />
          </div>
          <p className="font-semibold text-gray-700">No shortlisted candidates</p>
          <p className="text-sm text-gray-400 mt-1">
            Shortlist applicants from the Applications tab.
          </p>
        </div>
      )}

      {/* List */}
      {!loading && candidates.length > 0 && (
        <div className="space-y-4">
          {candidates.map((candidate, i) => (
            <ApplicantsCard
              key={i}
              data={candidate}
              isShortlisted={true}
              fetchApplications={fetchShortlisted}
            />
          ))}
        </div>
      )}
    </div>
  );
}
