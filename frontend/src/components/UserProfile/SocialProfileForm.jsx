import React, { useEffect, useState } from "react";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import InputField from "../Common/FormComponents/InputField";
import { userService } from "../../services/userService";

function SocialProfileForm({ userData }) {
  const initialFormData = {
    website: userData?.userProfile?.socialProfiles?.portfolioWebsite || "",
    linkedin: userData?.userProfile?.socialProfiles?.linkedin || "",
    twitter: userData?.userProfile?.socialProfiles?.twitter || "",
    github: userData?.userProfile?.socialProfiles?.github || "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [isChanged, setIsChanged] = useState(false);
  const [updating, setUpdating] = useState(null);
  useEffect(() => {
    if (userData) {
      setFormData({
        ...formData,
        website: userData?.userProfile?.socialProfiles?.portfolioWebsite || "",
        linkedin: userData?.userProfile?.socialProfiles?.linkedin || "",
        twitter: userData?.userProfile?.socialProfiles?.twitter || "",
        github: userData?.userProfile?.socialProfiles?.github || "",
      });
    }
  }, [userData]);

  useEffect(() => {
    setIsChanged(JSON.stringify(formData) !== JSON.stringify(initialFormData));
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Only send non-empty social URLs; prepend https:// if missing protocol
    const ensureUrl = (val) => {
      if (!val?.trim()) return undefined;
      return val.startsWith("http") ? val.trim() : `https://${val.trim()}`;
    };

    const data = {
      socialProfiles: {
        portfolioWebsite: ensureUrl(formData.website),
        linkedin:         ensureUrl(formData.linkedin),
        twitter:          ensureUrl(formData.twitter),
        github:           ensureUrl(formData.github),
      },
    };

    // Remove undefined keys so Zod doesn't see them
    Object.keys(data.socialProfiles).forEach((k) => {
      if (data.socialProfiles[k] === undefined) delete data.socialProfiles[k];
    });
    try {
      setUpdating(true);
      const res = await userService.updateUserProfile(data);
      if (res.statusCode === 200) {
        setIsChanged(false);
      }
      setUpdating(false);
    } catch (error) {
      console.log(error);
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    console.log(formData);
  };
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <InputField
          label="Website / Portfolio"
          id="website"
          value={formData.website}
          onChange={handleInputChange}
          isRequired={false}
          icon={<i className="fa-solid fa-globe"></i>}
          placeholder={"https://"}
        />
        <InputField
          label="Linkedin"
          id="linkedin"
          value={formData.linkedin}
          onChange={handleInputChange}
          isRequired={false}
          icon={<i className="fa-brands fa-linkedin-in"></i>}
          placeholder={"https://www.linkedin.com/in/username"}
        />
        <InputField
          label="Twitter"
          id="twitter"
          value={formData.twitter}
          onChange={handleInputChange}
          isRequired={false}
          icon={<i className="fa-brands fa-twitter"></i>}
          placeholder={"https://twitter.com/username"}
        />
        <InputField
          label="GitHub"
          id="github"
          value={formData.github}
          onChange={handleInputChange}
          isRequired={false}
          placeholder={"https://github.com/username"}
          icon={<i className="fa-brands fa-github"></i>}
        />
        {isChanged && (
          <div className="flex gap-6 my-4 justify-end">
            <SubmissionButton type="button" onClick={handleCancel} variant="secondary" label="Cancel" />
            <SubmissionButton type="submit" onClick={handleSubmit} variant="primary" label={updating ? "Saving..." : "Save"} />
          </div>
        )}
      </form>
    </div>
  );
}

export default SocialProfileForm;
