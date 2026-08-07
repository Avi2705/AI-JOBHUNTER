import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { userService } from "../services/userService";
import type { User, JobSeekerProfile } from "../types";

function fmt(dateString: string) {
  return new Date(dateString).toLocaleDateString(undefined, { year: "numeric", month: "short" });
}

export default function UserPublicProfile() {
  const { id }   = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!id) return;
    userService.getPublicProfile(id)
      .then((res) => setUser(res.data ?? null))
      .catch(console.error);
  }, [id]);

  const profile = user?.userProfile as JobSeekerProfile | undefined;

  return (
    <div className="flex flex-col items-center min-h-screen bg-base-200 mt-14 py-10 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-base-200 w-full max-w-3xl p-8">
        {/* Avatar + name */}
        <div className="flex flex-col items-center mb-6">
          <div className="avatar mb-4">
            <div className="w-24 h-24 rounded-full ring ring-primary ring-offset-2">
              <img src={profile?.profilePicture} alt={profile?.name} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{profile?.name}</h2>
          <div className="flex gap-2 items-center text-sm text-gray-500 mt-1">
            <span>{profile?.yearsOfExperience ?? 0} yrs experience</span>
            {profile?.address?.country && <><span>·</span><span className="capitalize">{profile.address.country}</span></>}
          </div>
          {/* Social links */}
          <div className="flex gap-4 mt-3 text-lg">
            {profile?.socialProfiles?.github && (
              <a href={profile.socialProfiles.github} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-primary">
                <i className="fa-brands fa-square-github" />
              </a>
            )}
            {profile?.socialProfiles?.linkedin && (
              <a href={profile.socialProfiles.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                <i className="fa-brands fa-linkedin" />
              </a>
            )}
            {profile?.socialProfiles?.portfolioWebsite && (
              <a href={profile.socialProfiles.portfolioWebsite} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                <i className="fa-solid fa-globe" />
              </a>
            )}
          </div>
        </div>

        {/* Bio */}
        {profile?.bio && (
          <p className="text-center text-gray-600 mb-8 max-w-xl mx-auto leading-relaxed">{profile.bio}</p>
        )}

        {/* Skills */}
        {(profile?.skills?.length ?? 0) > 0 && (
          <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile!.skills!.map((s, i) => (
                <span key={i} className="badge badge-outline text-xs">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Work Experience */}
        {(profile?.workExperience?.length ?? 0) > 0 && (
          <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-3">Work Experience</h3>
            {profile!.workExperience!.map((exp, i) => (
              <div key={i} className="flex items-start gap-4 border border-base-200 rounded-xl p-4 mb-3">
                <div className="w-12 h-12 rounded-lg border flex items-center justify-center overflow-hidden shrink-0">
                  <img src={(exp.company as any)?.logoUrl} alt="" className="w-10 h-10 object-contain" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">{exp.jobTitle}</p>
                  <p className="text-sm text-gray-500">{(exp.company as any)?.name}</p>
                  {exp.startMonth && exp.endMonth && (
                    <p className="text-xs text-gray-400">
                      {fmt(String(exp.startMonth))} — {fmt(String(exp.endMonth))}
                    </p>
                  )}
                  {exp.description && <p className="text-sm text-gray-600 mt-1">{exp.description}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {(profile?.education?.length ?? 0) > 0 && (
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Education</h3>
            {profile!.education!.map((edu, i) => (
              <div key={i} className="border border-base-200 rounded-xl p-4 mb-3">
                <p className="font-medium text-gray-800">{edu.institution}</p>
                <p className="text-sm text-gray-500">{edu.degree} in {edu.fieldOfStudy}</p>
                {edu.startYear && edu.endYear && (
                  <p className="text-xs text-gray-400">{edu.startYear} — {edu.endYear}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
