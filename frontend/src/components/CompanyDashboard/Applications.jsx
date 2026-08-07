import React, { useEffect, useState } from "react";
import ApplicantsCard from "./ApplicantsCard";
import { companyService } from "../../services/companyService";
import { useSearchParams } from "react-router-dom";

const SKELETON = Array(2).fill(null);

export default function Applications() {
  const [applicants, setApplicants] = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [searchParams]  = useSearchParams();
  const jobId = searchParams.get("jobId");

  useEffect(() => { fetchApplications(); }, [jobId]);

  const fetchApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await companyService.getAllApplications(jobId);
      setApplicants(res.data || []);
    } catch (e) {
      setError(e?.message || "Failed to load applications.");
    }
    setLoading(false);
  };

  return (
    <div className="p-5 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Applications</h2>
          {jobId && <p className="text-xs text-gray-400 mt-0.5">Filtered by selected job</p>}
        </div>
        <div className="flex items-center gap-3">
          {!loading && (
            <span className="badge badge-primary badge-outline text-xs">
              {applicants.length} applicant{applicants.length !== 1 ? "s" : ""}
            </span>
          )}
          <button onClick={fetchApplications} disabled={loading}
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
      {!loading && applicants.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-base-200 rounded-2xl">
          <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mb-4">
            <i className="fa-solid fa-inbox text-gray-400 text-2xl" />
          </div>
          <p className="font-semibold text-gray-700">No applications yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Applications will appear here once candidates apply.
          </p>
        </div>
      )}

      {/* List */}
      {!loading && applicants.length > 0 && (
        <div className="space-y-4">
          {applicants.map((applicant, i) => (
            <ApplicantsCard
              key={i}
              data={applicant}
              isShortlisted={false}
              fetchApplications={fetchApplications}
            />
          ))}
        </div>
      )}
    </div>
  );
}
