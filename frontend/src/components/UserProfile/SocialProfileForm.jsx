import React, { useEffect, useState, useCallback } from "react";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { toast } from "react-hot-toast";
import { Globe } from "lucide-react";
import { Linkedin, Twitter, Github } from "../ui/Icons";

const FIELDS = [
  {
    key: "website",
    name: "website",
    label: "Website / Portfolio",
    placeholder: "https://yoursite.dev",
    icon: <Globe size={14} />,
  },
  {
    key: "linkedin",
    name: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/username",
    icon: <Linkedin size={14} />,
  },
  {
    key: "twitter",
    name: "twitter",
    label: "Twitter / X",
    placeholder: "https://twitter.com/username",
    icon: <Twitter size={14} />,
  },
  {
    key: "github",
    name: "github",
    label: "GitHub",
    placeholder: "https://github.com/username",
    icon: <Github size={14} />,
  },
];

function SocialProfileForm({ userData }) {
  const updateUserData = useUpdateUserData();

  const getProfiles = useCallback((data) => ({
    website:  data?.userProfile?.socialProfiles?.portfolioWebsite ?? "",
    linkedin: data?.userProfile?.socialProfiles?.linkedin         ?? "",
    twitter:  data?.userProfile?.socialProfiles?.twitter          ?? "",
    github:   data?.userProfile?.socialProfiles?.github           ?? "",
  }), []);

  const [saved,    setSaved]    = useState(() => getProfiles(userData));
  const [formData, setFormData] = useState(() => getProfiles(userData));
  const [changed,  setChanged]  = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (userData) {
      const p = getProfiles(userData);
      setSaved(p);
      setFormData(p);
      setChanged(false);
    }
  }, [userData, getProfiles]);

  useEffect(() => {
    setChanged(JSON.stringify(formData) !== JSON.stringify(saved));
  }, [formData, saved]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const ensureUrl = (val) => {
    if (!val?.trim()) return undefined;
    return val.trim().startsWith("http") ? val.trim() : `https://${val.trim()}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const data = {
        socialProfiles: {
          portfolioWebsite: ensureUrl(formData.website),
          linkedin:         ensureUrl(formData.linkedin),
          twitter:          ensureUrl(formData.twitter),
          github:           ensureUrl(formData.github),
        },
      };
      // Remove undefined keys
      Object.keys(data.socialProfiles).forEach((k) => {
        if (data.socialProfiles[k] === undefined) delete data.socialProfiles[k];
      });

      const res = await userService.updateUserProfile(data);
      if (res?.statusCode === 200 || res?.data) {
        await updateUserData();
        setSaved(formData);
        setChanged(false);
        toast.success("Social profiles updated! 🔗");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to update social profiles");
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setFormData(saved);
    setChanged(false);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
      {FIELDS.map((field) => (
        <div className="profile-field" key={field.key}>
          <label htmlFor={field.key} className="profile-label">
            <span style={{ color: "#818cf8" }}>{field.icon}</span>
            {field.label}
          </label>
          <input
            type="url"
            id={field.key}
            name={field.name}
            value={formData[field.key]}
            onChange={handleChange}
            placeholder={field.placeholder}
            className="profile-input"
          />
        </div>
      ))}

      {changed && (
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8 }}>
          <SubmissionButton type="button" onClick={handleCancel} variant="secondary" label="Reset" />
          <SubmissionButton
            type="submit"
            variant="primary"
            label={updating ? "Saving…" : "Save Changes"}
            loading={updating}
            disabled={updating}
          />
        </div>
      )}
    </form>
  );
}

export default SocialProfileForm;
