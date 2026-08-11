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
      <div className="min-h-screen bg-[#080818] pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <ProfileSkeleton />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#080818] pt-24 px-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display font-bold text-white text-2xl mb-2">Profile Not Found</h2>
          <p className="text-surface-400 text-sm mb-6">
            The candidate profile you are looking for is private or does not exist.
          </p>
          <Link to="/jobs" className="btn-neon inline-flex items-center gap-2">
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
    <div className="min-h-screen bg-[#080818] pt-20 pb-16">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        {/* Profile Card Header */}
        <div className="gaming-card overflow-hidden">
          <div className="profile-banner" />
          <div className="px-6 pb-6 pt-0 relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 mb-4">
              <div className="w-24 h-24 rounded-2xl bg-slate-900 border-4 border-slate-900 shadow-2xl overflow-hidden flex items-center justify-center">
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
                      className="btn-neon px-4 py-2 text-xs flex items-center gap-2"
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
              <h1 className="text-2xl font-display font-bold text-white">{name}</h1>
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            </div>

            <p className="text-indigo-300 font-medium text-sm mt-0.5">
              {primaryRole || "Job Seeker"}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-surface-400 mt-2">
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin size={13} className="text-indigo-400" />
                  {location}
                </span>
              )}
              {yearsOfExperience !== undefined && (
                <span className="flex items-center gap-1">
                  <Briefcase size={13} className="text-indigo-400" />
                  {yearsOfExperience} years experience
                </span>
              )}
            </div>

            {/* Social Links */}
            {socialProfiles && (
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-white/10">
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
          <div className="gaming-card p-6">
            <h3 className="font-display font-bold text-white text-base mb-3">About Candidate</h3>
            <p className="text-surface-300 text-sm leading-relaxed whitespace-pre-line">{bio}</p>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="gaming-card p-6">
            <h3 className="font-display font-bold text-white text-base mb-4">Verified Skills</h3>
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
          <div className="gaming-card p-6">
            <h3 className="font-display font-bold text-white text-base mb-4">Experience</h3>
            <div className="space-y-4">
              {workExperience.map((exp: WorkExperience, idx: number) => (
                <div key={idx} className="exp-card">
                  <h4 className="font-bold text-white text-sm">{exp.jobTitle || "Role"}</h4>
                  <p className="text-xs text-indigo-300">{(exp.company as any)?.name || "Company"}</p>
                  {(exp as any).description && (
                    <p className="text-xs text-surface-400 mt-2 leading-relaxed">{(exp as any).description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="gaming-card p-6">
            <h3 className="font-display font-bold text-white text-base mb-4">Education</h3>
            <div className="space-y-4">
              {education.map((edu: Education, idx: number) => (
                <div key={idx} className="exp-card">
                  <h4 className="font-bold text-white text-sm">{edu.institution || "University"}</h4>
                  <p className="text-xs text-indigo-300">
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
