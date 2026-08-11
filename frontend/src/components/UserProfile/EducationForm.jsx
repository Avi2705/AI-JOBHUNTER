import React, { useState, useEffect, useCallback } from "react";
import { userService } from "../../services/userService";
import InputField from "../Common/FormComponents/InputField";
import { Calendar, GraduationCap, X } from "lucide-react";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import { toast } from "react-hot-toast";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { useSelector } from "react-redux";

function EducationForm({ setShowAddEducation, educationFormData, setEducationFormData }) {
  const { userData } = useSelector((s) => s.auth);
  const updateUserData = useUpdateUserData();

  const [form, setForm] = useState({
    institution: "",
    degree: "",
    fieldOfStudy: "",
    startDate: "",
    endDate: "",
    currentlyStudying: false,
    description: "",
    ...educationFormData,
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (educationFormData) setForm({ ...form, ...educationFormData });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [educationFormData]);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }, []);

  const handleCancel = () => {
    setShowAddEducation(false);
    setEducationFormData(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newEntry = {
        institution: form.institution,
        degree: form.degree,
        fieldOfStudy: form.fieldOfStudy,
        startDate: form.startDate,
        endDate: form.currentlyStudying ? null : form.endDate,
        currentlyStudying: form.currentlyStudying,
        description: form.description,
      };

      const existing = userData?.userProfile?.education ?? [];
      const updated = educationFormData
        ? existing.map((item) => (item.id === educationFormData.id ? newEntry : item))
        : [...existing, newEntry];

      const res = await userService.updateUserProfile({ education: updated });
      if (res?.statusCode === 200 || res?.data) {
        await updateUserData();
        toast.success("Education saved! 🎓");
        setShowAddEducation(false);
        setEducationFormData(null);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to save education");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="gaming-card" style={{ padding: 16, marginBottom: 12 }}>
      <InputField
        label="Institution"
        id="institution"
        name="institution"
        value={form.institution}
        onChange={handleChange}
        placeholder="University of Example"
        isRequired
      />
      <InputField
        label="Degree"
        id="degree"
        name="degree"
        value={form.degree}
        onChange={handleChange}
        placeholder="Bachelor of Science"
        isRequired
      />
      <InputField
        label="Field of Study"
        id="fieldOfStudy"
        name="fieldOfStudy"
        value={form.fieldOfStudy}
        onChange={handleChange}
        placeholder="Computer Science"
      />
      <div className="profile-field">
        <label className="profile-label">
          <Calendar size={13} style={{ color: "#818cf8" }} /> Period
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            className="profile-input"
            required
          />
          {form.currentlyStudying ? (
            <input type="text" disabled placeholder="Present" className="profile-input" />
          ) : (
            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              className="profile-input"
            />
          )}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: "var(--text-muted)" }}>
          <input
            type="checkbox"
            name="currentlyStudying"
            checked={form.currentlyStudying}
            onChange={handleChange}
          />
          I am currently studying here
        </label>
      </div>
      <div className="profile-field">
        <label htmlFor="description" className="profile-label">Description / Highlights</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Dean's list, research project…"
          className="profile-textarea"
        />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 8 }}>
        <SubmissionButton type="button" onClick={handleCancel} variant="secondary" label="Cancel" />
        <SubmissionButton type="submit" variant="primary" label={saving ? "Saving…" : "Save"} loading={saving} disabled={saving} />
      </div>
    </form>
  );
}

export default EducationForm;
