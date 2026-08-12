import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Mail, Phone, ExternalLink, Edit3, Camera, Sparkles, CheckCircle2 } from "lucide-react";
import { getProfilePictureUrl } from "../../utils/imageUtils";

export default function ProfileHeader({
  profile = {},
  email = "",
  completionScore = 0,
  onEditClick = null,
  onPhotoUpload = null,
  isUploadingPhoto = false,
  publicId = undefined,
}) {
  const [imgError, setImgError] = React.useState(false);
  const {
    name = "Job Seeker",
    primaryRole = "Full Stack Developer",
    location = "India",
    contactNumber = "",
    profilePicture = "",
    publicProfile = true,
  } = profile;

  React.useEffect(() => {
    setImgError(false);
  }, [profilePicture]);

  const resolvedPic = getProfilePictureUrl(profilePicture);

  return (
    <div className="bg-[#1E293B] border border-white/12 rounded-2xl overflow-hidden mb-8 shadow-md text-white">
      {/* Banner top (Dark Surface) */}
      <div className="profile-banner relative bg-[#0F172A]">
        <div className="absolute top-4 right-4 flex gap-2">
          {publicId && (
            <Link
              to={`/user/${publicId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/20 transition-all"
            >
              <ExternalLink size={13} />
              Public Profile
            </Link>
          )}
          {onEditClick && (
            <button
              onClick={onEditClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-xs font-bold text-[#0F172A] transition-all shadow-md"
            >
              <Edit3 size={13} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Main header body */}
      <div className="px-6 pb-6 pt-0 relative bg-[#1E293B]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 mb-4">
          {/* Avatar & Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
            {/* Avatar container */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#0F172A] border-4 border-[#1E293B] shadow-md overflow-hidden flex items-center justify-center relative">
                {resolvedPic && !imgError ? (
                  <img
                    src={resolvedPic}
                    alt={name}
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-[#0F172A] flex items-center justify-center text-2xl font-bold text-[#F59E0B]">
                    {(name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                {isUploadingPhoto && (
                  <div className="absolute inset-0 bg-[#0F172A]/80 flex items-center justify-center text-white text-xs">
                    Uploading...
                  </div>
                )}
              </div>

              {/* Photo upload trigger */}
              {onPhotoUpload && (
                <label className="absolute bottom-1 right-1 p-2 rounded-xl bg-[#F59E0B] text-[#0F172A] cursor-pointer hover:bg-[#D97706] transition-colors shadow-md border border-[#1E293B]">
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onPhotoUpload}
                  />
                </label>
              )}
            </div>

            {/* Name & Headline */}
            <div className="mt-2 sm:mt-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  {name}
                </h1>
                <CheckCircle2 size={18} className="text-[#F59E0B] shrink-0" />
              </div>
              <p className="text-[#F59E0B] font-semibold text-sm sm:text-base mt-0.5">
                {primaryRole}
              </p>

              {/* Contact meta strip */}
              <div className="flex flex-wrap gap-4 text-xs text-white/80 mt-2">
                {location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-[#F59E0B]" />
                    {location}
                  </span>
                )}
                {email && (
                  <span className="flex items-center gap-1">
                    <Mail size={13} className="text-[#F59E0B]" />
                    {email}
                  </span>
                )}
                {contactNumber && (
                  <span className="flex items-center gap-1">
                    <Phone size={13} className="text-[#F59E0B]" />
                    {contactNumber}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Strength Widget */}
          <div className="bg-[#0F172A] border border-white/10 rounded-2xl p-4 min-w-[240px]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#F59E0B]" />
                Profile Strength
              </span>
              <span className="font-bold text-[#F59E0B]">{completionScore}%</span>
            </div>
            <div className="strength-bar-track bg-white/10">
              <div
                className="strength-bar-fill bg-[#F59E0B]"
                style={{ width: `${completionScore}%` }}
              />
            </div>
            <p className="text-[11px] text-white/70 mt-2">
              {completionScore >= 80
                ? "Your profile is strong and visible to recruiters!"
                : "Complete missing details to rank higher in recruiter searches."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
