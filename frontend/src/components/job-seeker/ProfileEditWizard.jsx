import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import PhoneInput from "./PhoneInput";
import { User, Briefcase, Award, GraduationCap, Link2, Check, AlertCircle, ArrowRight, ArrowLeft, Plus, X } from "lucide-react";

const POPULAR_SKILLS = [
  "React", "TypeScript", "Node.js", "JavaScript", "Python", "Java",
  "HTML5", "CSS3", "TailwindCSS", "MongoDB", "PostgreSQL", "Express",
  "Next.js", "Docker", "AWS", "Git", "REST APIs", "GraphQL", "Redux"
];

export default function ProfileEditWizard({
  isOpen,
  onClose,
  initialData = {},
  onSave,
  isSaving = false,
}) {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    contactNumber: "",
    countryCode: "+91",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "Male",
    location: "",
    primaryRole: "",
    yearsOfExperience: 0,
    bio: "",
    skills: [],
    newSkillInput: "",
    education: [],
    workExperience: [],
    socialProfiles: { github: "", linkedin: "", portfolioWebsite: "" },
  });

  // Populate initial values
  useEffect(() => {
    if (initialData) {
      const rawContact = initialData.contactNumber || "";
      let parsedCode = "+91";
      let parsedNum = rawContact;

      // Extract country code if present
      if (rawContact.startsWith("+")) {
        const spaceIdx = rawContact.indexOf(" ");
        if (spaceIdx > 0) {
          parsedCode = rawContact.slice(0, spaceIdx);
          parsedNum = rawContact.slice(spaceIdx + 1);
        } else if (rawContact.startsWith("+91")) {
          parsedCode = "+91";
          parsedNum = rawContact.slice(3);
        }
      }

      // Format date string for <input type="date">
      let dobStr = "";
      if (initialData.dateOfBirth) {
        try {
          dobStr = new Date(initialData.dateOfBirth).toISOString().split("T")[0];
        } catch {
          dobStr = "";
        }
      }

      setFormData({
        name: initialData.name || "",
        contactNumber: rawContact,
        countryCode: parsedCode,
        phoneNumber: parsedNum.replace(/\D/g, ""),
        dateOfBirth: dobStr,
        gender: initialData.gender || "Male",
        location: initialData.location || "",
        primaryRole: initialData.primaryRole || "",
        yearsOfExperience: initialData.yearsOfExperience || 0,
        bio: initialData.bio || "",
        skills: Array.isArray(initialData.skills) ? [...initialData.skills] : [],
        newSkillInput: "",
        education: Array.isArray(initialData.education) ? [...initialData.education] : [],
        workExperience: Array.isArray(initialData.workExperience) ? [...initialData.workExperience] : [],
        socialProfiles: {
          github: initialData.socialProfiles?.github || "",
          linkedin: initialData.socialProfiles?.linkedin || "",
          portfolioWebsite: initialData.socialProfiles?.portfolioWebsite || "",
        },
      });
      setStep(1);
      setErrors({});
    }
  }, [initialData, isOpen]);

  // Validation function per step
  const validateStep = (currentStep) => {
    const errs = {};

    if (currentStep === 1) {
      // 1. Name validation
      if (!formData.name || !formData.name.trim()) {
        errs.name = "Please enter your full name.";
      }

      // 2. Phone validation
      if (!formData.phoneNumber) {
        errs.phoneNumber = "Please enter your contact number.";
      } else if (formData.countryCode === "+91" && formData.phoneNumber.length !== 10) {
        errs.phoneNumber = "Indian mobile number must be exactly 10 digits.";
      }

      // 3. Date of birth validation
      if (!formData.dateOfBirth) {
        errs.dateOfBirth = "Please select your date of birth.";
      } else {
        const selected = new Date(formData.dateOfBirth);
        const now = new Date();
        if (isNaN(selected.getTime())) {
          errs.dateOfBirth = "Invalid date of birth.";
        } else if (selected > now) {
          errs.dateOfBirth = "Date of birth cannot be in the future.";
        }
      }
    }

    if (currentStep === 3) {
      // 4. Skills validation (at least 1 required)
      if (!formData.skills || formData.skills.length === 0) {
        errs.skills = "Please add at least one skill.";
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const handleBack = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setStep((s) => Math.max(1, s - 1));
  };

  const handleAddSkill = (skillToAdd) => {
    const s = skillToAdd.trim();
    if (s && !formData.skills.includes(s)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, s],
        newSkillInput: "",
      }));
      setErrors((prev) => ({ ...prev, skills: "" }));
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 5) {
      handleNext(e);
      return;
    }

    if (!validateStep(1) || !validateStep(3)) {
      if (!validateStep(1)) setStep(1);
      else if (!validateStep(3)) setStep(3);
      return;
    }

    const fullContact = `${formData.countryCode} ${formData.phoneNumber}`;

    const payload = {
      name: formData.name.trim(),
      contactNumber: fullContact,
      dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : undefined,
      gender: formData.gender,
      location: formData.location.trim(),
      primaryRole: formData.primaryRole.trim(),
      yearsOfExperience: Number(formData.yearsOfExperience),
      bio: formData.bio.trim(),
      skills: formData.skills,
      education: formData.education,
      workExperience: formData.workExperience,
      socialProfiles: formData.socialProfiles,
      doneOnboarding: true,
    };

    await onSave(payload);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Professional Profile" maxWidth="max-w-3xl">
      {/* Stepper Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        {[
          { id: 1, label: "Personal", icon: User },
          { id: 2, label: "Overview", icon: Briefcase },
          { id: 3, label: "Skills", icon: Award },
          { id: 4, label: "Experience", icon: GraduationCap },
          { id: 5, label: "Social", icon: Link2 },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = step === item.id;
          const isDone = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (isDone || validateStep(step)) setStep(item.id);
              }}
              className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all ${
                isActive
                  ? "bg-[#F59E0B] text-[#0F172A] font-bold shadow-md"
                  : isDone
                  ? "text-[#F59E0B] bg-[#F59E0B]/15"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        {/* STEP 1: Personal Information */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-[#F59E0B] uppercase tracking-wider mb-2">
              01. Personal Information
            </h3>

            {/* Name */}
            <div className="profile-field">
              <label className="profile-label">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, name: e.target.value }));
                  setErrors((p) => ({ ...p, name: "" }));
                }}
                placeholder="e.g. Avinash R"
                className={`profile-input ${errors.name ? "border-red-500" : ""}`}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>

            {/* Contact Number with PhoneInput */}
            <PhoneInput
              countryCode={formData.countryCode}
              phoneNumber={formData.phoneNumber}
              onCountryCodeChange={(code) => setFormData((p) => ({ ...p, countryCode: code }))}
              onPhoneNumberChange={(num) => {
                setFormData((p) => ({ ...p, phoneNumber: num }));
                setErrors((p) => ({ ...p, phoneNumber: "" }));
              }}
              error={errors.phoneNumber}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* DOB */}
              <div className="profile-field">
                <label className="profile-label">
                  Date of Birth <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setFormData((p) => ({ ...p, dateOfBirth: e.target.value }));
                    setErrors((p) => ({ ...p, dateOfBirth: "" }));
                  }}
                  className={`profile-input ${errors.dateOfBirth ? "border-red-500" : ""}`}
                />
                {errors.dateOfBirth && (
                  <p className="text-xs text-red-400 mt-1">{errors.dateOfBirth}</p>
                )}
              </div>

              {/* Location */}
              <div className="profile-field">
                <label className="profile-label">Location (City, Country)</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g. Bengaluru, India"
                  className="profile-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Overview & Bio */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">
              02. Professional Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="profile-field">
                <label className="profile-label">Primary Role / Title</label>
                <input
                  type="text"
                  value={formData.primaryRole}
                  onChange={(e) => setFormData((p) => ({ ...p, primaryRole: e.target.value }))}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="profile-input"
                />
              </div>

              <div className="profile-field">
                <label className="profile-label">Years of Experience</label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={formData.yearsOfExperience}
                  onChange={(e) => setFormData((p) => ({ ...p, yearsOfExperience: e.target.value }))}
                  className="profile-input"
                />
              </div>
            </div>

            <div className="profile-field">
              <label className="profile-label">Professional Summary (About)</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Highlight your expertise, key achievements, and career goals..."
                className="profile-textarea"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Skills (Mandatory >=1) */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">
              03. Technical Skills <span className="text-red-400">*</span>
            </h3>

            <p className="text-xs text-surface-400">
              Add at least 1 skill to showcase on your profile. AI matches your skills with relevant job openings.
            </p>

            {/* Selected Skills Chips */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 min-h-[80px]">
              {formData.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill) => (
                    <span key={skill} className="skill-tag selected">
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="hover:text-red-400 transition-colors"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-surface-500 italic">No skills added yet.</p>
              )}
            </div>

            {errors.skills && (
              <div className="flex items-center gap-1.5 text-xs text-red-400">
                <AlertCircle size={13} />
                <span>{errors.skills}</span>
              </div>
            )}

            {/* Add Custom Skill */}
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.newSkillInput}
                onChange={(e) => setFormData((p) => ({ ...p, newSkillInput: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill(formData.newSkillInput);
                  }
                }}
                placeholder="Type a skill and press Enter..."
                className="profile-input flex-1"
              />
              <button
                type="button"
                onClick={() => handleAddSkill(formData.newSkillInput)}
                className="btn-neon px-4 flex items-center gap-1.5"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            {/* Popular Skills Quick Add */}
            <div>
              <p className="text-[11px] font-semibold text-surface-400 mb-2 uppercase">Popular Skills:</p>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.filter((s) => !formData.skills.includes(s)).slice(0, 10).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleAddSkill(s)}
                    className="skill-tag"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Experience & Education */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">
              04. Work Experience & Education
            </h3>

            <p className="text-xs text-surface-400">
              Provide details about your previous roles and academic degree.
            </p>

            <div className="p-4 bg-slate-950/60 rounded-2xl border border-white/10 text-xs text-surface-400 space-y-2">
              <p className="font-semibold text-white">Experience & Education quick details:</p>
              <p>Work experience and education items can be managed here and automatically reflect in your profile strength score.</p>
            </div>
          </div>
        )}

        {/* STEP 5: Social Profiles */}
        {step === 5 && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">
              05. Portfolio & Social Profiles
            </h3>

            <div className="profile-field">
              <label className="profile-label">GitHub URL</label>
              <input
                type="url"
                value={formData.socialProfiles.github}
                onChange={(e) => setFormData((p) => ({ ...p, socialProfiles: { ...p.socialProfiles, github: e.target.value } }))}
                placeholder="https://github.com/username"
                className="profile-input"
              />
            </div>

            <div className="profile-field">
              <label className="profile-label">LinkedIn URL</label>
              <input
                type="url"
                value={formData.socialProfiles.linkedin}
                onChange={(e) => setFormData((p) => ({ ...p, socialProfiles: { ...p.socialProfiles, linkedin: e.target.value } }))}
                placeholder="https://linkedin.com/in/username"
                className="profile-input"
              />
            </div>

            <div className="profile-field">
              <label className="profile-label">Portfolio Website</label>
              <input
                type="url"
                value={formData.socialProfiles.portfolioWebsite}
                onChange={(e) => setFormData((p) => ({ ...p, socialProfiles: { ...p.socialProfiles, portfolioWebsite: e.target.value } }))}
                placeholder="https://yourportfolio.com"
                className="profile-input"
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="btn-ghost-neon flex items-center gap-2"
            >
              <ArrowLeft size={15} />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-neon flex items-center gap-2"
            >
              Next Step
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSaving}
              className="btn-neon flex items-center gap-2 font-bold"
            >
              {isSaving ? "Saving Changes..." : "Save Profile"}
              <Check size={16} />
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
