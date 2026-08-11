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
    <div className="gaming-card overflow-hidden mb-8">
      {/* Banner top */}
      <div className="profile-banner relative">
        <div className="absolute top-4 right-4 flex gap-2">
          {publicId && (
            <Link
              to={`/user/${publicId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-md text-xs font-semibold text-white border border-white/10 transition-all"
            >
              <ExternalLink size={13} />
              Public Profile
            </Link>
          )}
          {onEditClick && (
            <button
              onClick={onEditClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 backdrop-blur-md text-xs font-semibold text-white transition-all shadow-lg"
            >
              <Edit3 size={13} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Main header body */}
      <div className="px-6 pb-6 pt-0 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 mb-4">
          {/* Avatar & Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
            {/* Avatar container */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-900 border-4 border-slate-900 shadow-2xl overflow-hidden flex items-center justify-center relative">
                {resolvedPic && !imgError ? (
                  <img
                    src={resolvedPic}
                    alt={name}
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">
                    {(name || "U").charAt(0).toUpperCase()}
                  </div>
                )}
                {isUploadingPhoto && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white text-xs">
                    Uploading...
                  </div>
                )}
              </div>

              {/* Photo upload trigger */}
              {onPhotoUpload && (
                <label className="absolute bottom-1 right-1 p-2 rounded-xl bg-indigo-600 text-white cursor-pointer hover:bg-indigo-500 transition-colors shadow-lg border border-white/20">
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
                <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              </div>
              <p className="text-indigo-300 font-medium text-sm sm:text-base mt-0.5">
                {primaryRole}
              </p>

              {/* Contact meta strip */}
              <div className="flex flex-wrap gap-4 text-xs text-surface-400 mt-2">
                {location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-indigo-400" />
                    {location}
                  </span>
                )}
                {email && (
                  <span className="flex items-center gap-1">
                    <Mail size={13} className="text-indigo-400" />
                    {email}
                  </span>
                )}
                {contactNumber && (
                  <span className="flex items-center gap-1">
                    <Phone size={13} className="text-indigo-400" />
                    {contactNumber}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Strength Widget */}
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 min-w-[240px] shadow-inner">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-surface-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-yellow-400" />
                Profile Strength
              </span>
              <span className="font-bold text-indigo-400 text-sm">{completionScore}%</span>
            </div>
            <div className="strength-bar-track mb-2">
              <div
                className="strength-bar-fill"
                style={{ width: `${Math.min(100, Math.max(0, completionScore))}%` }}
              />
            </div>
            <p className="text-[11px] text-surface-400">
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
