import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Briefcase, MapPin, GraduationCap, Globe, Code, FileText, CheckCircle2, ArrowLeft } from "lucide-react";
import { Linkedin } from "../components/ui/Icons";
import { userService } from "../services/userService";
import { ProfileSkeleton } from "../components/job-seeker/Skeleton";
import type { User, JobSeekerProfile, WorkExperience, Education } from "../types";
import { getProfilePictureUrl, getResumeUrl } from "../utils/imageUtils";

const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

export default function UserPublicProfile() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    userService
      .getPublicProfile(id)
      .then((r) => setUser(r.data ?? null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <ProfileSkeleton />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0F172A] pt-24 px-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display font-bold text-white text-2xl mb-2">Profile Not Found</h2>
          <p className="text-white/70 text-sm mb-6">
            The candidate profile you are looking for is private or does not exist.
          </p>
          <Link to="/jobs" className="btn-neon inline-flex items-center gap-2 font-bold">
            Explore Openings
          </Link>
        </div>
      </div>
    );
  }

  const profile = user.userProfile as JobSeekerProfile;
  const {
    name = "Candidate Profile",
    bio,
    location,
    profilePicture,
    skills = [],
    workExperience = [],
    education = [],
    socialProfiles,
    yearsOfExperience,
    resume,
    primaryRole,
  } = profile;

  return (
    <div className="min-h-screen bg-[#FFFFFF] pt-20 pb-16 text-[#0F172A]">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        {/* Profile Card Header */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="profile-banner bg-slate-100 border-b border-slate-200" />
          <div className="px-6 pb-6 pt-0 relative bg-[#FFFFFF]">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 mb-4">
              <div className="w-24 h-24 rounded-2xl bg-white border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
                <img
                  src={getProfilePictureUrl(profilePicture)}
                  alt={name}
                  className="w-full h-full object-cover"
                  onError={(e: any) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                />
              </div>

              {resume && (() => {
                const resolvedResumeUrl = getResumeUrl(resume);
                return (
                  <div className="flex gap-2">
                    <a
                      href={resolvedResumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-neon px-4 py-2 text-xs flex items-center gap-2 font-bold"
                    >
                      <FileText size={15} />
                      View Resume
                    </a>
                    <a
                      href={resolvedResumeUrl}
                      download
                      className="btn-ghost-neon px-4 py-2 text-xs flex items-center gap-2"
                    >
                      Download
                    </a>
                  </div>
                );
              })()}
            </div>

            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-display font-bold text-[#0F172A]">{name}</h1>
              <CheckCircle2 size={18} className="text-[#EA580C] shrink-0" />
            </div>

            <p className="text-[#EA580C] font-bold text-sm mt-0.5">
              {primaryRole || "Job Seeker"}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] mt-2">
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin size={13} className="text-[#EA580C]" />
                  {location}
                </span>
              )}
              {yearsOfExperience !== undefined && (
                <span className="flex items-center gap-1">
                  <Briefcase size={13} className="text-[#EA580C]" />
                  {yearsOfExperience} years experience
                </span>
              )}
            </div>

            {/* Social Links */}
            {socialProfiles && (
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100">
                {socialProfiles.linkedin && (
                  <a
                    href={socialProfiles.linkedin.startsWith("http") ? socialProfiles.linkedin : `https://${socialProfiles.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost-neon px-3 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <Linkedin size={14} /> LinkedIn
                  </a>
                )}
                {socialProfiles.github && (
                  <a
                    href={socialProfiles.github.startsWith("http") ? socialProfiles.github : `https://${socialProfiles.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost-neon px-3 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <Code size={14} /> GitHub
                  </a>
                )}
                {socialProfiles.portfolioWebsite && (
                  <a
                    href={socialProfiles.portfolioWebsite.startsWith("http") ? socialProfiles.portfolioWebsite : `https://${socialProfiles.portfolioWebsite}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost-neon px-3 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <Globe size={14} /> Portfolio
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        {bio && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-display font-bold text-[#EA580C] text-base mb-3">About Candidate</h3>
            <p className="text-[#334155] text-sm leading-relaxed whitespace-pre-line font-medium">{bio}</p>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-display font-bold text-[#EA580C] text-base mb-4">Verified Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill: string) => (
                <span key={skill} className="skill-tag selected">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Work Experience */}
        {workExperience.length > 0 && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-display font-bold text-[#EA580C] text-base mb-4">Experience</h3>
            <div className="space-y-4">
              {workExperience.map((exp: any, idx: number) => {
                const companyName = typeof exp.company === "object"
                  ? (exp.company?.name || exp.company?.companyName || "Company")
                  : (exp.company || exp.companyName || "Company");
                const roleTitle = exp.role || exp.jobTitle || exp.title || "Role / Position";
                const isCurrent = Boolean(exp.currentlyWorking || exp.isCurrent || !exp.endDate);
                const startDate = exp.startDate ? String(exp.startDate).split("T")[0] : (exp.startYear ? String(exp.startYear) : null);
                const endDate = isCurrent ? "Present" : (exp.endDate ? String(exp.endDate).split("T")[0] : (exp.endYear ? String(exp.endYear) : null));

                return (
                  <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-bold text-[#0F172A] text-sm">{roleTitle}</h4>
                      {isCurrent && (
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] shrink-0">
                          Currently working here
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#EA580C] font-bold">{companyName}</p>
                    {(startDate || endDate) && (
                      <p className="text-[11px] text-[#64748B] mt-1">
                        {startDate || "—"} to {endDate || "Present"}
                      </p>
                    )}
                    {exp.description && (
                      <p className="text-xs text-[#334155] mt-2 leading-relaxed font-medium">{exp.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-display font-bold text-[#EA580C] text-base mb-4">Education</h3>
            <div className="space-y-4">
              {education.map((edu: Education, idx: number) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                  <h4 className="font-bold text-[#0F172A] text-sm">{edu.institution || "University"}</h4>
                  <p className="text-xs text-[#EA580C] font-bold">
                    {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
