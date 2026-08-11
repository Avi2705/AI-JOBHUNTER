import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { companyService } from "../../services/companyService";
import { getProfilePictureUrl, getResumeUrl } from "../../utils/imageUtils";

const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";
const DEFAULT_LOGO   = "https://photos.wellfound.com/startups/i/267839-22e9550a168c9834c67a3e55e2577688-medium_jpg.jpg?buster=1677467708";

function fmt(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString(undefined, { year: "numeric", month: "short" });
}

function duration(start, end) {
  if (!start || !end) return null;
  const s = new Date(start), e = new Date(end);
  const totalMonths = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  const years  = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return [years  > 0 ? `${years}y`  : null,
          months > 0 ? `${months}mo` : null].filter(Boolean).join(" ");
}

export default function ApplicantsCard({ isShortlisted, data, fetchApplications }) {
  const navigate = useNavigate();
  const [actionLoading, setActionLoading] = useState(null);

  const { applicantProfile, jobDetails } = data ?? {};

  if (!applicantProfile?.userProfile) {
    return (
      <div className="bg-white border border-base-200 rounded-2xl p-4 text-sm text-gray-400">
        Applicant profile not available.
      </div>
    );
  }

  const {
    profilePicture, name, bio, skills = [],
    education = [], workExperience = [],
    address, yearsOfExperience, resume, socialProfiles,
  } = applicantProfile.userProfile;

  const action = async (fn, label) => {
    setActionLoading(label);
    try { await fn(); await fetchApplications(); }
    catch (e) { console.error(e); }
    setActionLoading(null);
  };

  const removing    = () => action(() => companyService.removeApplication({
    jobId: jobDetails._id, applicantId: applicantProfile._id }), "remove");

  const shortlisting = () => action(() => companyService.shortlistCandidate({
    jobId: jobDetails._id, applicantId: applicantProfile._id }), "shortlist");

  const unshortlisting = () => action(() => companyService.removeFromShortlist({
    jobId: jobDetails._id, applicantId: applicantProfile._id }), "unshortlist");

  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border-b border-base-200">
        <div className="flex items-center gap-4">
          <div className="avatar">
            <div className="w-14 h-14 rounded-full ring ring-primary ring-offset-1 overflow-hidden">
              <img src={getProfilePictureUrl(profilePicture)} alt={name}
                onError={(e) => { e.currentTarget.src = DEFAULT_AVATAR; }} />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-base">{name || "—"}</h3>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500 flex-wrap">
              <span>{yearsOfExperience ?? 0} yrs exp</span>
              {address?.country && <><span>·</span><span className="capitalize">{address.country}</span></>}
            </div>
            {jobDetails?.title && (
              <span className="mt-1.5 inline-block text-xs bg-blue-50 text-blue-700 font-medium px-2 py-0.5 rounded-full">
                Applied for: {jobDetails.title}
              </span>
            )}
          </div>
        </div>

        {/* Quick links */}
        <div className="flex gap-2 flex-wrap">
          {socialProfiles?.linkedin && (
            <a href={socialProfiles.linkedin} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 btn btn-xs bg-blue-600 text-white border-0 hover:bg-blue-700">
              <i className="fa-brands fa-linkedin text-xs" /> LinkedIn
            </a>
          )}
          {resume && (
            <a href={getResumeUrl(resume)} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 btn btn-xs bg-emerald-600 text-white border-0 hover:bg-emerald-700">
              <i className="fa-solid fa-file-lines text-xs" /> Resume
            </a>
          )}
          <button onClick={() => navigate(`/user/${applicantProfile._id}`)}
            className="flex items-center gap-1.5 btn btn-xs bg-gray-800 text-white border-0 hover:bg-gray-900">
            <i className="fa-solid fa-eye text-xs" /> Profile
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {/* Bio */}
        {bio && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Bio</p>
            <p className="text-sm text-gray-700 leading-relaxed">{bio}</p>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {skills.slice(0, 10).map((s, i) => (
                <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md font-medium">{s}</span>
              ))}
              {skills.length > 10 && <span className="text-xs text-gray-400">+{skills.length - 10}</span>}
            </div>
          </div>
        )}

        {/* Work experience */}
        {workExperience.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Experience</p>
            <div className="space-y-2">
              {workExperience.slice(0, 3).map((exp, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg border border-base-200 flex items-center justify-center overflow-hidden shrink-0 bg-base-100">
                    <img src={exp.company?.logoUrl || DEFAULT_LOGO} alt=""
                      className="w-7 h-7 object-contain"
                      onError={(e) => { e.currentTarget.src = DEFAULT_LOGO; }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{exp.jobTitle || "—"}</p>
                    <p className="text-xs text-gray-500">{exp.company?.name || "—"}</p>
                    {exp.startMonth && (
                      <p className="text-xs text-gray-400">
                        {fmt(exp.startMonth)}{exp.endMonth ? ` – ${fmt(exp.endMonth)}` : " – Present"}
                        {exp.endMonth && <span className="ml-1">({duration(exp.startMonth, exp.endMonth)})</span>}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Education</p>
            <div className="space-y-1.5">
              {education.slice(0, 2).map((edu, i) => (
                <div key={i} className="text-sm">
                  <p className="font-medium text-gray-800">
                    {edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}
                  </p>
                  <p className="text-xs text-gray-500">
                    {edu.institution}
                    {edu.startYear && edu.endYear ? ` · ${edu.startYear} – ${edu.endYear}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-2 p-4 border-t border-base-200 bg-base-50">
        {isShortlisted ? (
          <>
            <button onClick={unshortlisting} disabled={!!actionLoading}
              className="flex-1 btn btn-sm bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 gap-2">
              {actionLoading === "unshortlist"
                ? <span className="loading loading-spinner loading-xs" />
                : <i className="fa-solid fa-xmark" />}
              Remove from Shortlist
            </button>
            <button className="flex-1 btn btn-sm bg-gray-800 hover:bg-gray-900 text-white border-0 gap-2">
              <i className="fa-regular fa-comment-dots" /> Message
            </button>
          </>
        ) : (
          <>
            <button onClick={removing} disabled={!!actionLoading}
              className="flex-1 btn btn-sm bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 gap-2">
              {actionLoading === "remove"
                ? <span className="loading loading-spinner loading-xs" />
                : <i className="fa-solid fa-xmark" />}
              Not Interested
            </button>
            <button onClick={shortlisting} disabled={!!actionLoading}
              className="flex-1 btn btn-sm bg-blue-600 hover:bg-blue-700 text-white border-0 gap-2">
              {actionLoading === "shortlist"
                ? <span className="loading loading-spinner loading-xs" />
                : <i className="fa-solid fa-bookmark" />}
              Shortlist
            </button>
            <button className="flex-1 btn btn-sm bg-gray-800 hover:bg-gray-900 text-white border-0 gap-2">
              <i className="fa-regular fa-comment-dots" /> Message
            </button>
          </>
        )}
      </div>
    </div>
  );
}
