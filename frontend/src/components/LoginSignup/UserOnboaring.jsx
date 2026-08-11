import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { CheckCircle2, ChevronRight, ChevronLeft, User, Briefcase, Plus, X } from "lucide-react";
import { Layers, FileText } from "../ui/Icons";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import PhoneInput from "../job-seeker/PhoneInput";

const STEPS = [
  { id: 1, title: "Basic Info", icon: <User size={16} />, desc: "Tell us about yourself" },
  { id: 2, title: "Professional", icon: <Briefcase size={16} />, desc: "Your role & experience" },
  { id: 3, title: "Skills & Work", icon: <Layers size={16} />, desc: "What you bring" },
  { id: 4, title: "Finish Up", icon: <FileText size={16} />, desc: "Almost there!" },
];

const LOCATIONS = ["India", "United States", "United Kingdom", "Australia", "Canada", "Germany", "France", "Singapore", "UAE", "Remote"];
const ROLES = ["Software Engineer", "Data Scientist", "Product Manager", "UI/UX Designer", "Marketing Manager", "Project Manager", "Sales Executive", "HR Manager", "Financial Analyst", "Business Analyst", "System Administrator", "DevOps Engineer"];
const EXP = ["Fresher", "1 year", "2 years", "3 years", "4 years", "5 years", "6+ years"];
const WORK_PREFS = ["Remote", "Hybrid", "Onsite"];

export default function UserOnboarding() {
  const navigate = useNavigate();
  const { userData } = useSelector((s) => s.auth);
  const updateUserData = useUpdateUserData();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [form, setForm] = useState({
    name: userData?.userProfile?.name || "",
    location: userData?.userProfile?.location || "India",
    countryCode: "+91",
    phoneNumber: "",
    dateOfBirth: "",
    primaryRole: "",
    yearsOfExperience: "",
    bio: "",
    currentCompany: "",
    currentTitle: "",
    notEmployed: false,
    skills: [],
    skillInput: "",
    workPreference: "",
    linkedin: "",
    website: "",
  });

  const set = (field) => (e) =>
    setForm((p) => ({ ...p, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!form.name.trim()) return "Please enter your full name.";
      if (!form.location) return "Please select your location.";
      if (!form.phoneNumber) return "Please enter your contact number.";
      if (form.countryCode === "+91" && form.phoneNumber.length !== 10) {
        return "Indian mobile number must be exactly 10 digits.";
      }
      if (!form.dateOfBirth) return "Please select your date of birth.";
      const dobDate = new Date(form.dateOfBirth);
      if (isNaN(dobDate.getTime()) || dobDate > new Date()) {
        return "Date of birth cannot be in the future.";
      }
    }
    if (currentStep === 2) {
      if (!form.primaryRole) return "Please select your primary role.";
      if (!form.yearsOfExperience) return "Please select your experience level.";
    }
    if (currentStep === 3) {
      if (!form.skills || form.skills.length === 0) {
        return "Please add at least one technical skill.";
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(4, s + 1));
  };

  const handleAddSkill = (skill) => {
    const s = skill.trim();
    if (s && !form.skills.includes(s)) {
      setForm((p) => ({ ...p, skills: [...p.skills, s], skillInput: "" }));
      setError("");
    }
  };

  const handleRemoveSkill = (skill) => {
    setForm((p) => ({ ...p, skills: p.skills.filter((item) => item !== skill) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateStep(1) || validateStep(2) || validateStep(3);
    if (err) {
      setError(err);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const fullContact = `${form.countryCode} ${form.phoneNumber}`;
      const payload = {
        name: form.name.trim(),
        location: form.location,
        contactNumber: fullContact,
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth) : undefined,
        primaryRole: form.primaryRole,
        yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience.split(" ")[0]) || 0 : 0,
        bio: form.bio.trim(),
        skills: form.skills,
        doneOnboarding: true,
        jobPreferences: form.workPreference ? { workMode: form.workPreference } : undefined,
      };

      if (!form.notEmployed && form.currentCompany.trim()) {
        payload.workExperience = [
          {
            jobTitle: form.currentTitle || "",
            company: { name: form.currentCompany },
          },
        ];
      }

      const social = {};
      if (form.linkedin.trim()) social.linkedin = form.linkedin.trim();
      if (form.website.trim()) social.portfolioWebsite = form.website.trim();
      if (Object.keys(social).length) payload.socialProfiles = social;

      await userService.updateUserProfile(payload);
      await updateUserData();
      navigate("/jobs");
    } catch (err) {
      setError(err?.message || "Failed to save profile. Please try again.");
    }
    setSaving(false);
  };

  const isLast = step === 4;

  return (
    <div className="min-h-screen bg-[#080818] pt-20 pb-16 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-white mb-2">Setup Your Job Seeker Profile</h1>
          <p className="text-sm text-surface-400">
            Step {step} of {STEPS.length} — {STEPS[step - 1].desc}
          </p>
        </div>

        <div className="gaming-card p-6 sm:p-8">
          <form onSubmit={isLast ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-white text-base mb-5">Basic Information</h2>

                <div className="profile-field">
                  <label className="profile-label">Full Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={set("name")}
                    placeholder="e.g. Avinash Reddy"
                    className="profile-input"
                  />
                </div>

                <PhoneInput
                  countryCode={form.countryCode}
                  phoneNumber={form.phoneNumber}
                  onCountryCodeChange={(code) => setForm((p) => ({ ...p, countryCode: code }))}
                  onPhoneNumberChange={(num) => setForm((p) => ({ ...p, phoneNumber: num }))}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="profile-field">
                    <label className="profile-label">Date of Birth *</label>
                    <input
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      value={form.dateOfBirth}
                      onChange={set("dateOfBirth")}
                      className="profile-input"
                    />
                  </div>

                  <div className="profile-field">
                    <label className="profile-label">Location *</label>
                    <select
                      value={form.location}
                      onChange={set("location")}
                      className="profile-input profile-select"
                    >
                      {LOCATIONS.map((loc) => (
                        <option key={loc} value={loc} className="bg-slate-900 text-white">
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Professional */}
            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-white text-base mb-5">Professional Information</h2>

                <div className="profile-field">
                  <label className="profile-label">Primary Role *</label>
                  <select
                    value={form.primaryRole}
                    onChange={set("primaryRole")}
                    className="profile-input profile-select"
                  >
                    <option value="">Select your role...</option>
                    {ROLES.map((r) => (
                      <option key={r} value={r} className="bg-slate-900 text-white">
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="profile-field">
                  <label className="profile-label">Years of Experience *</label>
                  <select
                    value={form.yearsOfExperience}
                    onChange={set("yearsOfExperience")}
                    className="profile-input profile-select"
                  >
                    <option value="">Select experience level...</option>
                    {EXP.map((e) => (
                      <option key={e} value={e} className="bg-slate-900 text-white">
                        {e}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="profile-field">
                  <label className="profile-label">About You</label>
                  <textarea
                    value={form.bio}
                    onChange={set("bio")}
                    placeholder="Brief summary of your expertise and goals..."
                    className="profile-textarea"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Skills & Work */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-white text-base mb-5">Technical Skills *</h2>

                <p className="text-xs text-surface-400">
                  Add at least 1 skill to proceed.
                </p>

                <div className="p-3 bg-slate-900 rounded-xl border border-white/10 min-h-[60px] flex flex-wrap gap-2">
                  {form.skills.map((s) => (
                    <span key={s} className="skill-tag selected">
                      {s}
                      <button type="button" onClick={() => handleRemoveSkill(s)}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.skillInput}
                    onChange={set("skillInput")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill(form.skillInput);
                      }
                    }}
                    placeholder="e.g. React, Node.js, Python"
                    className="profile-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill(form.skillInput)}
                    className="btn-neon px-4"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Finish Up */}
            {step === 4 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-white text-base mb-5">Preferences & Social Links</h2>

                <div className="profile-field">
                  <label className="profile-label">Preferred Work Mode</label>
                  <div className="flex gap-2 flex-wrap">
                    {WORK_PREFS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, workPreference: f.workPreference === p ? "" : p }))}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                          form.workPreference === p
                            ? "bg-indigo-600 border-indigo-500 text-white"
                            : "bg-slate-900 border-white/10 text-surface-400"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="profile-field">
                  <label className="profile-label">LinkedIn Profile</label>
                  <input
                    type="url"
                    value={form.linkedin}
                    onChange={set("linkedin")}
                    placeholder="https://linkedin.com/in/yourname"
                    className="profile-input"
                  />
                </div>
              </div>
            )}

            {/* Error banner */}
            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <span>⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* Step navigation buttons */}
            <div className="flex items-center justify-between mt-8 pt-5 border-t border-white/10">
              <button
                type="button"
                onClick={() => { setError(""); setStep((s) => Math.max(1, s - 1)); }}
                disabled={step === 1}
                className="btn-ghost-neon px-4 py-2 text-xs flex items-center gap-1"
              >
                <ChevronLeft size={16} /> Back
              </button>

              <button
                type="submit"
                disabled={saving}
                className="btn-neon px-6 py-2.5 text-xs font-bold flex items-center gap-1"
              >
                {saving ? (
                  "Saving Profile..."
                ) : isLast ? (
                  <>
                    <CheckCircle2 size={15} /> Finish Setup
                  </>
                ) : (
                  <>
                    Next Step <ChevronRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
