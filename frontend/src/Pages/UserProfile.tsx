import React, { useState, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import useUpdateUserData from "../hooks/useUpdateUserData";
import { userService } from "../services/userService";
import ProfileHeader from "../components/job-seeker/ProfileHeader";
import ResumeCard from "../components/job-seeker/ResumeCard";
import ProfileEditWizard from "../components/job-seeker/ProfileEditWizard";
import EditProfile from "../components/UserProfile/EditProfile";
import ResumeAnalysis from "../components/UserProfile/ResumeAnalysis";
import { User, FileText, Sparkles, MapPin, Briefcase, Award, GraduationCap, Globe, CheckCircle2, ExternalLink, Eye } from "lucide-react";
import { toast } from "react-hot-toast";
import type { JobSeekerProfile } from "../types";
import { getResumeUrl } from "../utils/imageUtils";

const TABS = [
  { key: "overview", label: "Overview", icon: <User size={16} /> },
  { key: "editProfile", label: "Detailed Editor", icon: <Briefcase size={16} /> },
  { key: "resume", label: "Resume & ATS", icon: <FileText size={16} /> },
  { key: "analysis", label: "AI Insights", icon: <Sparkles size={16} />, badge: "AI" },
];

export default function UserProfile() {
  const navigate = useNavigate();
  const updateUserData = useUpdateUserData();
  const { userData } = useAppSelector((s) => s.auth);

  const [tab, setTab] = useState("overview");
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  if (userData?.role === "employer") return <Navigate to="/" replace />;

  const profile = userData?.userProfile as JobSeekerProfile | undefined;
  const email = userData?.email || "";

  // Compute profile strength score
  const completionScore = useMemo(() => {
    if (!profile) return 0;
    const checks = [
      !!profile.name,
      !!profile.bio,
      !!profile.location,
      !!(profile.skills?.length),
      !!(profile.workExperience?.length),
      !!(profile.education?.length),
      !!profile.resume,
      !!profile.primaryRole,
      !!(profile.socialProfiles?.linkedin || profile.socialProfiles?.github),
      !!profile.contactNumber,
    ];
    const filled = checks.filter(Boolean).length;
    return Math.round((filled / checks.length) * 100);
  }, [profile]);

  // Photo upload handler
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      await userService.updateProfilePicture(file);
      await updateUserData();
      toast.success("Profile picture updated! 🎉");
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload profile picture");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  // Resume upload handler
  const handleResumeUpload = async (formData: FormData) => {
    setIsUploadingResume(true);
    try {
      await userService.uploadResumeFile(formData);
      await updateUserData();
      toast.success("Resume uploaded successfully! 📄");
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload resume");
    } finally {
      setIsUploadingResume(false);
    }
  };

  // Resume delete handler
  const handleResumeDelete = async () => {
    try {
      await userService.deleteResume();
      await updateUserData();
      toast.success("Resume deleted.");
    } catch (err: any) {
      toast.error(err?.message || "Could not delete resume.");
    }
  };

  // Wizard save handler
  const handleSaveWizard = async (payload: Record<string, unknown>) => {
    setIsSaving(true);
    try {
      await userService.updateUserProfile(payload);
      await updateUserData();
      toast.success("Profile updated successfully! ✅");
      setIsWizardOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080818] pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Quick action buttons */}
        <div className="flex items-center justify-end gap-2 mb-3">
          {profile?.resume && (
            <a
              href={getResumeUrl(profile.resume, userData?._id)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold hover:bg-indigo-600/40 transition-all"
            >
              <FileText size={13} />
              View Resume
            </a>
          )}
          {userData?._id && (
            <a
              href={`/user/${userData._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-600/40 transition-all"
            >
              <ExternalLink size={13} />
              Public Profile
            </a>
          )}
        </div>
        {/* Header Component */}
        {/* @ts-ignore — ProfileHeader is JSX, prop types inferred from defaults */}
        {(ProfileHeader as any)({
          profile,
          email,
          completionScore,
          onEditClick: () => setIsWizardOpen(true),
          onPhotoUpload: handlePhotoUpload,
          isUploadingPhoto,
          publicId: userData?._id,
        })}

        {/* Navigation Tabs */}
        <div className="gaming-card overflow-hidden mb-6">
          <div className="tab-bar overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`tab-btn ${tab === t.key ? "active" : ""}`}
              >
                {t.icon}
                {t.label}
                {t.badge && <span className="badge-ai ml-1">{t.badge}</span>}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div className="p-6">
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="space-y-8 animate-fade-in">
                {/* About Section */}
                <div className="border-b border-white/10 pb-6">
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User size={16} />
                    About & Bio
                  </h3>
                  <p className="text-surface-300 text-sm leading-relaxed whitespace-pre-line">
                    {profile?.bio || "No summary added yet. Click 'Edit Profile' to add your professional bio."}
                  </p>
                </div>

                {/* Skills Section */}
                <div className="border-b border-white/10 pb-6">
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Award size={16} />
                    Technical Skills
                  </h3>
                  {profile?.skills && profile.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill: string) => (
                        <span key={skill} className="skill-tag selected">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-surface-400 italic">No skills added yet.</p>
                  )}
                </div>

                {/* Resume Card Component */}
                <ResumeCard
                  resumeUrl={getResumeUrl(profile?.resume)}
                  onUpload={handleResumeUpload}
                  onDelete={handleResumeDelete}
                  isUploading={isUploadingResume}
                />

                {/* Work Experience */}
                <div className="border-b border-white/10 pb-6">
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Briefcase size={16} />
                    Work Experience
                  </h3>
                  {profile?.workExperience && profile.workExperience.length > 0 ? (
                    <div className="space-y-3">
                      {profile.workExperience.map((exp: any, idx: number) => (
                        <div key={idx} className="exp-card">
                          <h4 className="font-bold text-white text-sm">{exp.jobTitle || "Role Title"}</h4>
                          <p className="text-xs text-indigo-300">{exp.company?.name || "Company Name"}</p>
                          {exp.description && (
                            <p className="text-xs text-surface-400 mt-2 leading-relaxed">{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-surface-400 italic">No work experience entries added.</p>
                  )}
                </div>

                {/* Education */}
                <div>
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <GraduationCap size={16} />
                    Education
                  </h3>
                  {profile?.education && profile.education.length > 0 ? (
                    <div className="space-y-3">
                      {profile.education.map((edu: any, idx: number) => (
                        <div key={idx} className="exp-card">
                          <h4 className="font-bold text-white text-sm">{edu.institution || "Institution Name"}</h4>
                          <p className="text-xs text-indigo-300">
                            {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ""}
                          </p>
                          {edu.startYear && (
                            <p className="text-[11px] text-surface-400 mt-1">
                              {edu.startYear} – {edu.endYear || "Present"}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-surface-400 italic">No education entries added.</p>
                  )}
                </div>
              </div>
            )}

            {/* DETAILED EDITOR TAB */}
            {tab === "editProfile" && <EditProfile />}

            {/* RESUME TAB */}
            {tab === "resume" && (
              <div className="space-y-6">
                <ResumeCard
                  resumeUrl={getResumeUrl(profile?.resume)}
                  onUpload={handleResumeUpload}
                  onDelete={handleResumeDelete}
                  isUploading={isUploadingResume}
                />
              </div>
            )}

            {/* AI INSIGHTS TAB */}
            {tab === "analysis" && <ResumeAnalysis />}
          </div>
        </div>
      </div>

      {/* Multi-step Profile Edit Wizard */}
      <ProfileEditWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        initialData={profile}
        onSave={handleSaveWizard}
        isSaving={isSaving}
      />
    </div>
  );
}
