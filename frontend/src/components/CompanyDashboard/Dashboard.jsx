import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { companyService } from "../../services/companyService";

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, iconBg, value, label, href }) {
  const content = (
    <div className="bg-white border border-base-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <i className={`fa-solid ${icon} text-xl text-white`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value ?? "—"}</p>
        <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      </div>
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : <div>{content}</div>;
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const [jobData,     setJobData]     = useState([]);
  const [applicants,  setApplicants]  = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          companyService.getCompanyJobListings(),
          companyService.getAllApplications(),
        ]);
        setJobData(jobsRes.data   || []);
        setApplicants(appsRes.data || []);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activeJobs   = jobData.filter((j) => j.active).length;
  const inactiveJobs = jobData.filter((j) => !j.active).length;

  return (
    <div className="px-5 py-6">

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="fa-briefcase"  iconBg="bg-green-400"  value={jobData.length}    label="Job Listings"      />
        <StatCard icon="fa-users"      iconBg="bg-blue-400"   value={applicants.length}  label="Total Applications" />
        <StatCard icon="fa-circle-xmark" iconBg="bg-yellow-400" value={inactiveJobs}    label="Inactive Jobs"     />
        <StatCard
          icon="fa-plus"
          iconBg="bg-gray-900"
          value="Post Job"
          label="Create new listing"
          href="/dashboard/post-job"
        />
      </div>

      {/* Job listings table */}
      <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-base-200 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Job Listings</h3>
          <Link to="/dashboard/post-job"
            className="btn btn-primary btn-sm text-white gap-2">
            <i className="fa-solid fa-plus text-xs" /> Post New Job
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16">
            <span className="loading loading-spinner loading-md text-primary" />
          </div>
        ) : jobData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 bg-base-200 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-briefcase text-gray-400 text-2xl" />
            </div>
            <p className="font-medium text-gray-600">No jobs posted yet</p>
            <p className="text-sm text-gray-400 mt-1">
              <Link to="/dashboard/post-job" className="text-primary hover:underline">
                Post your first job
              </Link>{" "}
              to start receiving applications.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm w-full">
              <thead className="bg-base-200 text-xs text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-5">Job Title</th>
                  <th className="py-3 px-5">Applications</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobData.map((job, index) => (
                  <tr key={job._id || index} className="hover:bg-base-50 border-t border-base-100">
                    <td className="py-3.5 px-5 font-medium text-gray-800">
                      {job.title}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="flex items-center gap-1.5 text-sm text-gray-600">
                        <i className="fa-solid fa-user text-gray-400 text-xs" />
                        {job?.applicants?.length ?? 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`badge badge-sm badge-outline ${
                        job.active ? "badge-success" : "badge-error"
                      }`}>
                        {job.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/job/${job._id}`)}
                          className="btn btn-ghost btn-xs gap-1 text-gray-600 hover:text-primary"
                        >
                          <i className="fa-solid fa-eye text-xs" /> View
                        </button>
                        <button
                          onClick={() => navigate(`/dashboard/applications?jobId=${job._id}`)}
                          className="btn btn-ghost btn-xs gap-1 text-gray-600 hover:text-blue-600"
                        >
                          <i className="fa-solid fa-users text-xs" /> Applicants
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
