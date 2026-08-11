import { useEffect, useState, useMemo } from "react";
import AboutForm from "./AboutForm";
import SocialProfileForm from "./SocialProfileForm";
import WorkExperienceCard from "./WorkExperienceCard";
import WorkExperienceForm from "./WorkExperienceForm";
import EducationCard from "./EducationCard";
import EducationForm from "./EducationForm";
import { useSelector } from "react-redux";
import SkillsSearch from "../Common/SkillsSearch";
import { Plus, Briefcase, GraduationCap, Wrench, Globe, User } from "lucide-react";

function SectionHeader({ icon, title, desc }) {
  return (
    <div className="profile-section-label">
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{
          width: 32, height: 32, borderRadius: 10,
          background: "rgba(37,99,235,0.10)",
          border: "1px solid rgba(37,99,235,0.18)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#2563eb", flexShrink: 0,
        }}>
          {icon}
        </span>
        <p className="profile-section-title">{title}</p>
      </div>
      <p className="profile-section-desc">{desc}</p>
    </div>
  );
}

function AddButton({ onClick, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 16px", borderRadius: 10,
        background: "rgba(37,99,235,0.08)",
        border: "1px dashed rgba(37,99,235,0.25)",
        color: "#2563eb", fontSize: "0.82rem", fontWeight: 600,
        cursor: "pointer", transition: "all 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(37,99,235,0.12)";
        e.currentTarget.style.borderColor = "rgba(37,99,235,0.35)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(37,99,235,0.08)";
        e.currentTarget.style.borderColor = "rgba(37,99,235,0.25)";
      }}
    >
      <Plus size={14} />
      {label}
    </button>
  );
}

function EditProfile() {
  const [showAddWorkExperience, setShowAddWorkExperience] = useState(false);
  const [showAddEducation, setShowAddEducation] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState(new Map());

  const { userData } = useSelector((store) => store.auth);

  // Null-safe access — default to empty arrays
  const userEducation      = userData?.userProfile?.education      ?? [];
  const userWorkExperience = userData?.userProfile?.workExperience ?? [];

  const [workExperienceFormData, setWorkExperienceFormData] = useState(null);
  const [educationFormData, setEducationFormData] = useState(null);

  useEffect(() => {
    if (userData?.userProfile?.skills?.length) {
      const initialSkills = new Map(
        userData.userProfile.skills.map((skill) => [skill, true])
      );
      setSelectedSkills(initialSkills);
    }
  }, [userData]);

  if (!userData) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 300 }}>
        <div className="spinner-brand" />
      </div>
    );
  }

  return (
    <div style={{ padding: "0 28px" }} className="animate-fade-in">

      {/* ── ABOUT ─────────────────────────────────── */}
      <div className="profile-section">
        <SectionHeader
          icon={<User size={15} />}
          title="About You"
          desc="Tell us about yourself so companies know who you are."
        />
        <div className="profile-section-content">
          <AboutForm userData={userData} />
        </div>
      </div>

      {/* ── SOCIAL PROFILES ───────────────────────── */}
      <div className="profile-section">
        <SectionHeader
          icon={<Globe size={15} />}
          title="Social Profiles"
          desc="Where can people find you online?"
        />
        <div className="profile-section-content">
          <SocialProfileForm userData={userData} />
        </div>
      </div>

      {/* ── WORK EXPERIENCE ───────────────────────── */}
      <div className="profile-section">
        <SectionHeader
          icon={<Briefcase size={15} />}
          title="Work Experience"
          desc="What other positions have you held?"
        />
        <div className="profile-section-content">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {userWorkExperience.length > 0 &&
              userWorkExperience.map((exp, index) => (
                <WorkExperienceCard
                  key={index}
                  exp={exp}
                  setShowAddWorkExperience={setShowAddWorkExperience}
                  setWorkExperienceFormData={setWorkExperienceFormData}
                />
              ))}

            {showAddWorkExperience ? (
              <WorkExperienceForm
                setShowAddWorkExperience={setShowAddWorkExperience}
                data={workExperienceFormData}
                setWorkExperienceFormData={setWorkExperienceFormData}
              />
            ) : (
              <AddButton
                onClick={() => { setWorkExperienceFormData(null); setShowAddWorkExperience(true); }}
                label="Add work experience"
              />
            )}
          </div>
        </div>
      </div>

      {/* ── EDUCATION ─────────────────────────────── */}
      <div className="profile-section">
        <SectionHeader
          icon={<GraduationCap size={15} />}
          title="Education"
          desc="What schools have you studied at?"
        />
        <div className="profile-section-content">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {userEducation.length > 0 &&
              userEducation.map((edu, index) => (
                <EducationCard
                  key={index}
                  edu={edu}
                  setShowAddEducation={setShowAddEducation}
                  setEducationFormData={setEducationFormData}
                />
              ))}

            {showAddEducation ? (
              <EducationForm
                setShowAddEducation={setShowAddEducation}
                educationFormData={educationFormData}
                setEducationFormData={setEducationFormData}
              />
            ) : (
              <AddButton
                onClick={() => { setEducationFormData(null); setShowAddEducation(true); }}
                label="Add education"
              />
            )}
          </div>
        </div>
      </div>

      {/* ── SKILLS ────────────────────────────────── */}
      <div className="profile-section">
        <SectionHeader
          icon={<Wrench size={15} />}
          title="Your Skills"
          desc="This helps companies hone in on your strengths."
        />
        <div className="profile-section-content">
          <SkillsSearch
            selectedSkills={selectedSkills}
            setSelectedSkills={setSelectedSkills}
            profile={true}
          />
        </div>
      </div>

    </div>
  );
}

export default EditProfile;
