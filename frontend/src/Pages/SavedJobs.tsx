import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { contentService } from "../services/contentService";
import { userService }    from "../services/userService";
import type { AnyJob } from "../types";

export default function SavedJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<AnyJob[]>([]);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { const res = await contentService.getSavedJobs(); setJobs(res.data || []); }
    catch (e) { console.error(e); }
  };

  const removeJob = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try { await userService.removeSavedJob(id); fetchData(); }
    catch (e) { console.error(e); }
  };

  return (
    <div className="mt-20 max-w-4xl mx-auto px-4 py-8" data-theme="jobhunter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <i className="fa-regular fa-bookmark text-5xl mb-4" />
          <p className="text-lg font-medium">No saved jobs yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => {
            const employer = job.employer?.userProfile;
            const logo     = "companyLogo" in (employer ?? {})
              ? (employer as { companyLogo?: string })?.companyLogo
              : undefined;
            const name     = "companyName" in (employer ?? {})
              ? (employer as { companyName?: string })?.companyName
              : undefined;

            return (
              <div key={job._id}
                onClick={() => navigate(`/job/${job._id}`)}
                className="bg-white border border-base-200 rounded-2xl p-5 flex items-center justify-between hover:shadow-md hover:border-blue-200 transition cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl border border-base-200 flex items-center justify-center bg-base-100 overflow-hidden">
                    <img src={logo} alt={name} className="w-10 h-10 object-contain" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{job.title}</p>
                    <p className="text-sm text-gray-400">{name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{job.location}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => removeJob(job._id, e)}
                  className="btn btn-ghost btn-sm text-red-500 hover:bg-red-50">
                  <i className="fa-solid fa-trash text-sm" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
