import React, { useMemo, useCallback, useReducer, useState, useEffect } from "react";
import { userService } from "../../services/userService";
import InputField from "../Common/FormComponents/InputField";
import SelectInput from "../Common/FormComponents/SelectInput";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import PhoneInput from "../job-seeker/PhoneInput";
import { toast } from "react-hot-toast";
import { Camera, Phone, Calendar, MapPin, Briefcase, Clock, Edit3, Save, RotateCcw, X } from "lucide-react";
import { getProfilePictureUrl } from "../../utils/imageUtils";

// ── Strict phone regex per country ─────────────────────
const phoneRegexMap = {
  "India":          { code: "+91",  regex: /^\d{10}$/,     hint: "10 digits starting 6-9" },
  "United States":  { code: "+1",   regex: /^\d{10}$/,     hint: "10 digits" },
  "United Kingdom": { code: "+44",  regex: /^\d{10}$/,     hint: "10 digits" },
  "Australia":      { code: "+61",  regex: /^\d{9}$/,      hint: "9 digits" },
  "Canada":         { code: "+1",   regex: /^\d{10}$/,     hint: "10 digits" },
  "Germany":        { code: "+49",  regex: /^\d{10,11}$/,  hint: "10-11 digits" },
  "France":         { code: "+33",  regex: /^\d{9}$/,      hint: "9 digits" },
  "Japan":          { code: "+81",  regex: /^\d{10,11}$/,  hint: "10-11 digits" },
  "UAE":            { code: "+971", regex: /^\d{9}$/,       hint: "9 digits" },
  "Singapore":      { code: "+65",  regex: /^\d{8}$/,      hint: "8 digits" },
  "Brazil":         { code: "+55",  regex: /^\d{10,11}$/,  hint: "10-11 digits" },
  "South Africa":   { code: "+27",  regex: /^\d{9}$/,      hint: "9 digits" },
  "China":          { code: "+86",  regex: /^\d{11}$/,     hint: "11 digits" },
};

// ── Reducer ─────────────────────────────────────────────
function buildInitialState(userData) {
  const p = userData?.userProfile ?? {};
  const rawContact = p.contactNumber ?? "";
  // Try to extract country code and number from "CountryName digit..." format
  const contactParts = rawContact.split(" ");

  return {
    name:              p.name              ?? "",
    location:          p.location          ?? "",
    primaryRole:       p.primaryRole       ?? "",
    yearsOfExperience: p.yearsOfExperience != null ? String(p.yearsOfExperience) : "",
    bio:               p.bio               ?? "",
    profilePicture:    p.profilePicture    ?? "",
    dateOfBirth:       p.dateOfBirth
      ? new Date(p.dateOfBirth).toISOString().split("T")[0]
      : "",
    countryCode:       contactParts.length >= 2 ? contactParts[0] : "",
    contactNumber:     contactParts.length >= 2 ? contactParts.slice(1).join(" ") : "",
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "FIELD":  return { ...state, [action.name]: action.value };
    case "RESET":  return action.initial;
    default:       return state;
  }
}

// ── Component ────────────────────────────────────────────
function AboutForm({ userData }) {
  const [uploadProgress, setUploadProgress] = useState(false);
  const [saving, setSaving]                 = useState(false);
  const [isEditing, setIsEditing]           = useState(false);

  const initial = useMemo(() => buildInitialState(userData), [userData]);
  const [state, dispatch] = useReducer(reducer, initial);

  const updateUserData = useUpdateUserData();

  // When userData changes externally (e.g. after page load), sync state
  useEffect(() => {
    dispatch({ type: "RESET", initial });
    setIsEditing(false);
  }, [initial]);

  // ── Memoized option lists ────────────────────────────
  const locationOptions = useMemo(() => [
    { value: "",               label: "Select Country" },
    { value: "India",          label: "🇮🇳  India" },
    { value: "United States",  label: "🇺🇸  United States" },
    { value: "United Kingdom", label: "🇬🇧  United Kingdom" },
    { value: "Australia",      label: "🇦🇺  Australia" },
    { value: "Canada",         label: "🇨🇦  Canada" },
    { value: "Germany",        label: "🇩🇪  Germany" },
    { value: "France",         label: "🇫🇷  France" },
    { value: "Japan",          label: "🇯🇵  Japan" },
    { value: "China",          label: "🇨🇳  China" },
    { value: "Brazil",         label: "🇧🇷  Brazil" },
    { value: "South Africa",   label: "🇿🇦  South Africa" },
    { value: "Singapore",      label: "🇸🇬  Singapore" },
    { value: "UAE",            label: "🇦🇪  UAE" },
    { value: "Remote",         label: "🌐  Remote / Worldwide" },
  ], []);

  const countryCodeOptions = useMemo(() => [
    { value: "",              label: "Code" },
    ...Object.entries(phoneRegexMap).map(([country, info]) => ({
      value: country,
      label: `${info.code}  ${country}`,
    })),
  ], []);

  const roleOptions = useMemo(() => [
    {
      label: "Technical",
      options: [
        { value: "Software Engineer",    label: "Software Engineer" },
        { value: "Data Scientist",       label: "Data Scientist" },
        { value: "System Administrator", label: "System Administrator" },
        { value: "DevOps Engineer",      label: "DevOps Engineer" },
        { value: "Business Analyst",     label: "Business Analyst" },
        { value: "Full Stack Developer", label: "Full Stack Developer" },
        { value: "Frontend Developer",   label: "Frontend Developer" },
        { value: "Backend Developer",    label: "Backend Developer" },
        { value: "Mobile Developer",     label: "Mobile Developer" },
        { value: "QA Engineer",          label: "QA Engineer" },
      ],
    },
    {
      label: "Management",
      options: [
        { value: "Project Manager",  label: "Project Manager" },
        { value: "Product Manager",  label: "Product Manager" },
        { value: "Team Lead",        label: "Team Lead" },
        { value: "Engineering Manager", label: "Engineering Manager" },
      ],
    },
    {
      label: "Design",
      options: [
        { value: "UI/UX Designer",   label: "UI/UX Designer" },
        { value: "Graphic Designer", label: "Graphic Designer" },
        { value: "Product Designer", label: "Product Designer" },
      ],
    },
    {
      label: "Other",
      options: [
        { value: "Marketing Manager",  label: "Marketing Manager" },
        { value: "Sales Executive",    label: "Sales Executive" },
        { value: "HR Manager",         label: "HR Manager" },
        { value: "Financial Analyst",  label: "Financial Analyst" },
      ],
    },
  ], []);

  const experienceOptions = useMemo(() => [
    { value: "",   label: "Select experience" },
    { value: "0",  label: "Fresher / No experience" },
    { value: "1",  label: "1 year" },
    { value: "2",  label: "2 years" },
    { value: "3",  label: "3 years" },
    { value: "4",  label: "4 years" },
    { value: "5",  label: "5 years" },
    { value: "6",  label: "6+ years" },
    { value: "10", label: "10+ years" },
  ], []);

  // ── Handlers ────────────────────────────────────────
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    dispatch({ type: "FIELD", name, value });
  }, []);

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview immediately
    const reader = new FileReader();
    reader.onload = () => {
      dispatch({ type: "FIELD", name: "profilePicture", value: reader.result });
    };
    reader.readAsDataURL(file);

    // Upload
    try {
      setUploadProgress(true);
      const res = await userService.updateProfilePicture(file);
      const newPic = res?.data?.userProfile?.profilePicture || res?.data?.profilePicture;
      if (newPic) {
        dispatch({ type: "FIELD", name: "profilePicture", value: newPic });
      }
      if (res?.statusCode === 200 || res?.data) {
        await updateUserData();
        toast.success("Profile picture updated! 🎉");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update profile picture");
    } finally {
      setUploadProgress(false);
    }
  }, [updateUserData]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    // Phone validation
    if (state.contactNumber && state.countryCode) {
      const mapping = phoneRegexMap[state.countryCode];
      if (mapping) {
        if (!mapping.regex.test(state.contactNumber)) {
          toast.error(
            `Invalid phone for ${state.countryCode}. Expected: ${mapping.hint}`
          );
          return;
        }
      }
    }

    setSaving(true);
    try {
      const payload = {
        name:              state.name,
        location:          state.location,
        primaryRole:       state.primaryRole,
        yearsOfExperience: state.yearsOfExperience !== "" ? Number(state.yearsOfExperience) : undefined,
        bio:               state.bio,
        dateOfBirth:       state.dateOfBirth || undefined,
      };

      if (state.countryCode && state.contactNumber) {
        const code = phoneRegexMap[state.countryCode]?.code ?? state.countryCode;
        payload.contactNumber = `${state.countryCode} ${state.contactNumber}`;
      }

      // Remove undefined keys
      Object.keys(payload).forEach((k) => {
        if (payload[k] === undefined) delete payload[k];
      });

      const res = await userService.updateUserProfile(payload);
      if (res?.statusCode === 200 || res?.data) {
        await updateUserData();
        toast.success("Profile saved successfully! ✅");
        setIsEditing(false); // Switch back to view mode
      }
    } catch (error) {
      toast.error(error?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  }, [state, updateUserData]);

  const handleReset = useCallback(() => {
    dispatch({ type: "RESET", initial });
    toast.success("Form reset to saved values");
  }, [initial]);

  const handleCancel = useCallback(() => {
    dispatch({ type: "RESET", initial });
    setIsEditing(false);
  }, [initial]);

  const today = new Date().toISOString().split("T")[0];
  const phoneHint = state.countryCode ? phoneRegexMap[state.countryCode]?.hint ?? "" : "";

  const [imgErr, setImgErr] = useState(false);
  useEffect(() => {
    setImgErr(false);
  }, [state.profilePicture]);

  const previewPic = getProfilePictureUrl(state.profilePicture);

  // ── READ-ONLY VIEW MODE ────────────────────────────
  if (!isEditing) {
    return (
      <div className="space-y-1">
        {/* Edit Button */}
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all"
          >
            <Edit3 size={14} />
            Edit Profile
          </button>
        </div>

        {/* Read-only fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Name */}
          <div className="profile-field">
            <span className="profile-label">Full Name</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.name || <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>

          {/* Location */}
          <div className="profile-field">
            <span className="profile-label"><MapPin size={13} className="inline text-indigo-400" /> Location</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.location || <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>

          {/* Primary Role */}
          <div className="profile-field">
            <span className="profile-label"><Briefcase size={13} className="inline text-indigo-400" /> Primary Role</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.primaryRole || <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>

          {/* Experience */}
          <div className="profile-field">
            <span className="profile-label"><Clock size={13} className="inline text-indigo-400" /> Experience</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.yearsOfExperience ? `${state.yearsOfExperience} year(s)` : <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>

          {/* Date of Birth */}
          <div className="profile-field">
            <span className="profile-label"><Calendar size={13} className="inline text-indigo-400" /> Date of Birth</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.dateOfBirth || <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>

          {/* Phone */}
          <div className="profile-field">
            <span className="profile-label"><Phone size={13} className="inline text-indigo-400" /> Contact Number</span>
            <div className="profile-input bg-white/2 cursor-default opacity-80">
              {state.countryCode && state.contactNumber
                ? `${phoneRegexMap[state.countryCode]?.code || state.countryCode} ${state.contactNumber}`
                : <span className="text-surface-500 italic">Not set</span>}
            </div>
          </div>
        </div>

        {/* Bio - full width */}
        <div className="profile-field mt-2">
          <span className="profile-label">✍️ Bio</span>
          <div className="profile-input bg-white/2 cursor-default opacity-80 min-h-[80px] whitespace-pre-line">
            {state.bio || <span className="text-surface-500 italic">No bio added yet</span>}
          </div>
        </div>
      </div>
    );
  }

  // ── EDIT MODE (form) ────────────────────────────────
  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>

      {/* Name */}
      <InputField
        label="Full Name"
        id="name"
        name="name"
        value={state.name}
        onChange={handleInputChange}
        isRequired
        placeholder="e.g. Alex Johnson"
      />

      {/* Profile Picture */}
      <div style={{ marginBottom: 20 }}>
        <label className="profile-label" style={{ marginBottom: 10, display: "block" }}>
          Profile Photo
        </label>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 16,
            overflow: "hidden",
            border: "2px solid var(--border-card)",
            boxShadow: uploadProgress ? "0 0 20px rgba(79,70,229,0.5)" : "none",
            background: "var(--bg-card)",
            transition: "box-shadow 0.3s",
            flexShrink: 0,
          }}>
            {previewPic && !imgErr ? (
              <img
                src={previewPic}
                alt="Avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={() => setImgErr(true)}
              />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg, #4f46e5, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "1.2rem" }}>
                {(state.name || "U").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <input
              type="file"
              id="profilePicture"
              name="profilePicture"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <button
              type="button"
              className="btn-ghost-neon"
              style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.8rem", padding: "8px 18px" }}
              onClick={() => document.getElementById("profilePicture").click()}
              disabled={uploadProgress}
            >
              <Camera size={14} />
              {uploadProgress ? "Uploading…" : "Change Photo"}
            </button>
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 6 }}>
              JPG, PNG, GIF — max 5 MB
            </p>
          </div>
        </div>
      </div>

      {/* Location */}
      <SelectInput
        label="📍  Location / Country"
        id="location"
        name="location"
        value={state.location}
        onChange={handleInputChange}
        options={locationOptions}
        isRequired
      />

      {/* Role + Experience row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <SelectInput
          label="🎯  Primary Role"
          id="primaryRole"
          name="primaryRole"
          value={state.primaryRole}
          onChange={handleInputChange}
          options={roleOptions}
          optgroup
          isRequired
        />
        <SelectInput
          label="⏱  Years of Experience"
          id="yearsOfExperience"
          name="yearsOfExperience"
          value={state.yearsOfExperience}
          onChange={handleInputChange}
          options={experienceOptions}
          isRequired
        />
      </div>

      {/* Date of Birth */}
      <div className="profile-field">
        <label htmlFor="dateOfBirth" className="profile-label">
          <span style={{ color: "#818cf8" }}>
            <Calendar size={13} />
          </span>
          Date of Birth
        </label>
        <input
          type="date"
          id="dateOfBirth"
          name="dateOfBirth"
          max={today}
          value={state.dateOfBirth}
          onChange={handleInputChange}
          className="profile-input"
        />
      </div>

      {/* Phone Input with strict country validation */}
      <PhoneInput
        countryCode={state.countryCode ? (state.countryCode.startsWith("+") ? state.countryCode : phoneRegexMap[state.countryCode]?.code || "+91") : "+91"}
        phoneNumber={state.contactNumber}
        onCountryCodeChange={(code) => {
          dispatch({ type: "FIELD", name: "countryCode", value: code });
        }}
        onPhoneNumberChange={(num) => {
          dispatch({ type: "FIELD", name: "contactNumber", value: num });
        }}
        required
      />

      {/* Bio */}
      <div className="profile-field">
        <label htmlFor="bio" className="profile-label">
          ✍️  Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          value={state.bio}
          onChange={handleInputChange}
          placeholder="Stanford CS, full-stack generalist; launched a successful Android app, worked at Google…"
          rows={5}
          className="profile-textarea"
        />
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, paddingTop: 12 }}>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-surface-300 text-sm font-semibold hover:bg-white/10 hover:text-white transition-all"
        >
          <RotateCcw size={13} />
          Reset
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-surface-300 text-sm font-semibold hover:bg-white/10 hover:text-white transition-all"
        >
          <X size={13} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <span className="loading loading-spinner loading-xs" />
              Saving…
            </>
          ) : (
            <>
              <Save size={14} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default AboutForm;

