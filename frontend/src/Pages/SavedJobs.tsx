import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Bookmark, Search, Trash2, ArrowRight } from "lucide-react";
import JobCard from "../components/job-seeker/JobCard";
import { JobCardSkeleton } from "../components/job-seeker/Skeleton";
import EmptyState from "../components/job-seeker/EmptyState";
import { contentService } from "../services/contentService";
import { userService } from "../services/userService";
import { toast } from "react-hot-toast";
import type { AnyJob } from "../types";

export default function SavedJobs() {
  const navigate = useNavigate();
  const { userData } = useSelector((s: any) => s.auth);
  const [jobs, setJobs] = useState<AnyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  const fetchSavedJobs = async () => {
    setLoading(true);
    try {
      const res = await contentService.getSavedJobs();
      const validJobs = (res.data || []).filter((j: any) => j !== null && Boolean(j?._id));
      setJobs(validJobs);
      setSavedJobIds(validJobs.map((j: any) => j._id));
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const handleToggleSave = async (jobId: string) => {
    try {
      await userService.removeSavedJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
      toast.success("Job removed from saved list.");
    } catch (err: any) {
      toast.error(err?.message || "Could not remove saved job.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] pt-20 pb-16">
      {/* Header Banner */}
      <div className="border-b border-slate-200 bg-[#F8FAFC] py-10 px-4 mb-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] text-xs font-bold mb-2">
              <Bookmark size={14} />
              Saved Job Wishlist
            </div>
            <h1 className="text-3xl font-display font-bold text-[#0F172A]">
              My Saved <span className="text-[#EA580C]">Jobs</span>
            </h1>
            <p className="text-[#334155] text-sm mt-1">
              {jobs.length > 0 ? `${jobs.length} bookmarked opportunities` : "Track opportunities you want to apply for."}
            </p>
          </div>

          <button
            onClick={() => navigate("/jobs")}
            className="btn-neon px-6 py-2.5 flex items-center gap-2 text-xs font-bold"
          >
            <Search size={14} />
            Explore More Jobs
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && jobs.length === 0 && (
          <EmptyState
            icon={Bookmark}
            title="No Saved Jobs Yet"
            description="You haven't bookmarked any jobs. Click the bookmark icon on any job card to save it for later."
            actionText="Find Jobs to Save"
            actionLink="/jobs"
          />
        )}

        {!loading && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                isSaved={true}
                onToggleSave={() => handleToggleSave(job._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
