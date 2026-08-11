import React, { useState, useCallback, useEffect } from "react";
import InputField from "../Common/FormComponents/InputField";
import { userService } from "../../services/userService";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { Calendar, Briefcase, X } from "lucide-react";

// Expected shape of a work experience entry
// { company, role, startDate, endDate, description, currentlyWorking }
function WorkExperienceForm({ setShowAddWorkExperience, data, setWorkExperienceFormData }) {
  const { userData } = useSelector((s) => s.auth);
  const updateUserData = useUpdateUserData();

  const initForm = useCallback((d) => ({
    company: d?.company || "",
    role: d?.role || "",
    startDate: d?.startDate ? String(d.startDate).split("T")[0] : "",
    endDate: d?.endDate ? String(d.endDate).split("T")[0] : "",
    description: d?.description || "",
    currentlyWorking: Boolean(d?.currentlyWorking),
  }), []);

  const [form, setForm] = useState(() => initForm(data));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(initForm(data));
  }, [data, initForm]);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }, []);

  const handleCancel = () => {
    setShowAddWorkExperience(false);
    setWorkExperienceFormData(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newEntry = {
        company: form.company,
        role: form.role,
        startDate: form.startDate,
        endDate: form.currentlyWorking ? null : form.endDate,
        description: form.description,
        currentlyWorking: form.currentlyWorking,
      };

      const existing = userData?.userProfile?.workExperience ?? [];
      const updated = data ? // editing existing entry
        existing.map((item) => (item.id === data.id ? newEntry : item))
        : [...existing, newEntry];

      const res = await userService.updateUserProfile({ workExperience: updated });
      if (res?.statusCode === 200 || res?.data) {
        await updateUserData();
        toast.success("Work experience saved! 🚀");
        setShowAddWorkExperience(false);
        setWorkExperienceFormData(null);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to save work experience");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="gaming-card" style={{ padding: 16, marginBottom: 12 }}>
      <div className="profile-field">
        <label htmlFor="company" className="profile-label">
          <Briefcase size={13} style={{ color: "#818cf8" }} /> Company
        </label>
        <input
          id="company"
          name="company"
          value={form.company || ""}
          onChange={handleChange}
          placeholder="Acme Corp"
          className="profile-input"
          required
        />
      </div>
      <div className="profile-field">
        <label htmlFor="role" className="profile-label">
          <Briefcase size={13} style={{ color: "#818cf8" }} /> Role / Title
        </label>
        <input
          id="role"
          name="role"
          value={form.role || ""}
          onChange={handleChange}
          placeholder="Senior Engineer"
          className="profile-input"
          required
        />
      </div>
      <div className="profile-field">
        <label className="profile-label">
          <Calendar size={13} style={{ color: "#818cf8" }} /> Period
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input
            type="date"
            name="startDate"
            value={form.startDate || ""}
            onChange={handleChange}
            className="profile-input"
            required
          />
          {form.currentlyWorking ? (
            <input
              type="text"
              disabled
              readOnly
              value="Present"
              className="profile-input"
            />
          ) : (
            <input
              type="date"
              name="endDate"
              value={form.endDate || ""}
              onChange={handleChange}
              className="profile-input"
            />
          )}
        </div>
        <div style={{ marginTop: 4 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: "var(--text-muted)" }}>
            <input
              type="checkbox"
              name="currentlyWorking"
              checked={form.currentlyWorking}
              onChange={handleChange}
            />
            I currently work here
          </label>
        </div>
      </div>
      <div className="profile-field">
        <label htmlFor="description" className="profile-label">
          Description / Achievements
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Implemented X, led Y, improved Z…"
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

export default WorkExperienceForm;
