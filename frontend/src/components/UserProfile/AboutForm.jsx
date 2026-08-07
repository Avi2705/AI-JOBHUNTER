import React, { useEffect, useState } from "react";
import { userService } from "../../services/userService";
import InputField from "../Common/FormComponents/InputField";
import SelectInput from "../Common/FormComponents/SelectInput";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import useUpdateUserData from "../../hooks/useUpdateUserData";
function AboutForm({ userData }) {
  const [formData, setFormData] = useState({
    name:              userData?.userProfile?.name              ?? "",
    location:          userData?.userProfile?.location          ?? "",
    primaryRole:       userData?.userProfile?.primaryRole       ?? "",
    yearsOfExperience: userData?.userProfile?.yearsOfExperience ?? "",
    bio:               userData?.userProfile?.bio               ?? "",
    profilePicture:    userData?.userProfile?.profilePicture    ?? "",
  });

  // Track saved state separately — don't compare to initialFormData
  const [saved,          setSaved]          = useState(false);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [updating,       setUpdating]       = useState(false);

  const updateUserData = useUpdateUserData();

  // Sync if parent userData changes (e.g. after refresh)
  useEffect(() => {
    if (userData) {
      setFormData({
        name:              userData.userProfile?.name              ?? "",
        location:          userData.userProfile?.location          ?? "",
        primaryRole:       userData.userProfile?.primaryRole       ?? "",
        yearsOfExperience: userData.userProfile?.yearsOfExperience ?? "",
        bio:               userData.userProfile?.bio               ?? "",
        profilePicture:    userData.userProfile?.profilePicture    ?? "",
      });
    }
  }, [userData]);

  const handleInputChange = (e) => {
    setSaved(false);
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Only upload the file — do NOT put base64 in formData
    // The base64 preview is just local state for the avatar display
    const reader = new FileReader();
    reader.onload = () => {
      // Update preview only — not sent to API
      setFormData((prev) => ({ ...prev, profilePicture: reader.result }));
    };
    reader.readAsDataURL(file);

    try {
      setUploadProgress(true);
      const res = await userService.updateProfilePicture(file);
      if (res.statusCode === 200) {
        updateUserData();
      }
    } catch (error) {
      console.error(`Error updating profile picture:`, error);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      // Never send profilePicture in the profile update — it's handled
      // separately via updateProfilePicture (multipart/form-data)
      const { profilePicture: _pic, ...payload } = formData;
      const res = await userService.updateUserProfile(payload);
      if (res.statusCode === 200) {
        setSaved(true);
        await updateUserData(); // refresh Redux with latest data
      }
    } catch (error) {
      console.error(error);
    }
    setUpdating(false);
  };

  const handleCancel = () => {
    setFormData({
      name:              userData?.userProfile?.name              ?? "",
      location:          userData?.userProfile?.location          ?? "",
      primaryRole:       userData?.userProfile?.primaryRole       ?? "",
      yearsOfExperience: userData?.userProfile?.yearsOfExperience ?? "",
      bio:               userData?.userProfile?.bio               ?? "",
      profilePicture:    userData?.userProfile?.profilePicture    ?? "",
    });
    setSaved(false);
  };

  const locationOptions = [
    { value: "default", label: "Select Country" },
    { value: "india", label: "India" },
    { value: "united_states", label: "United States" },
    { value: "united_kingdom", label: "United Kingdom" },
    { value: "australia", label: "Australia" },
    { value: "canada", label: "Canada" },
    { value: "germany", label: "Germany" },
    { value: "france", label: "France" },
    { value: "japan", label: "Japan" },
    { value: "china", label: "China" },
    { value: "brazil", label: "Brazil" },
    { value: "south_africa", label: "South Africa" },
  ];

  const roleOptions = [
    {
      label: "Technical Roles",
      options: [
        { value: "software_engineer", label: "Software Engineer" },
        { value: "data_scientist", label: "Data Scientist" },
        { value: "system_admin", label: "System Administrator" },
      ],
    },
    {
      label: "Management Roles",
      options: [
        { value: "project_manager", label: "Project Manager" },
        { value: "product_manager", label: "Product Manager" },
        { value: "team_lead", label: "Team Lead" },
      ],
    },
    {
      label: "Design Roles",
      options: [
        { value: "ui_designer", label: "UI Designer" },
        { value: "ux_designer", label: "UX Designer" },
        { value: "graphic_designer", label: "Graphic Designer" },
      ],
    },
  ];

  const experienceOptions = [
    { value: "0", label: "Less than 1 year" },
    { value: "1", label: "1 year" },
    { value: "2", label: "2 years" },
    { value: "3", label: "3 years" },
    { value: "4", label: "4 years" },
    { value: "5", label: "5 years" },
    { value: "6", label: "More than 5 years" },
  ];

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <InputField
          label="Your Name"
          id="name"
          value={formData.name}
          onChange={handleInputChange}
          isRequired={true}
        />
        <div className="py-5 flex gap-5 items-center">
          <div className="rounded-full h-[4.5rem] w-[4.5rem] overflow-hidden border">
            <img src={formData.profilePicture} alt="User" />
          </div>
          <div>
            <input
              type="file"
              id="profilePicture"
              name="profilePicture"
              onChange={handleFileChange}
              hidden
            />
            <button
              type="button"
              className="border border-black py-2 px-3 rounded-md font-medium text-sm"
              onClick={() => document.getElementById("profilePicture").click()}
            >
              {uploadProgress ? "Uploading..." : "Upload a new photo"}
            </button>
          </div>
        </div>
        <SelectInput
          label="Where are you based?"
          id="location"
          value={formData.location}
          onChange={handleInputChange}
          options={locationOptions}
          isRequired={true}
        />
        <div className="flex flex-col md:flex-row">
          <div className="w-full md:w-3/5 pr-2">
            <SelectInput
              label="Select your primary role"
              id="primaryRole"
              value={formData.primaryRole}
              onChange={handleInputChange}
              options={roleOptions}
              isRequired={true}
              optgroup={true}
            />
          </div>
          <div className="w-full md:w-2/5 pr-2">
            <SelectInput
              label="Years of experience"
              id="yearsOfExperience"
              value={formData.yearsOfExperience}
              onChange={handleInputChange}
              options={experienceOptions}
              isRequired={true}
            />
          </div>
        </div>
        <div>
          <label htmlFor="address" className="block font-medium">
            Your bio
          </label>
          <textarea
            id="address"
            name="bio"
            value={formData.bio}
            onChange={handleInputChange}
            placeholder="Stanford CS, Full stack generalist; launched a successful Android app, worked at Google"
            rows="5"
            cols="50"
            className="w-full p-2 rounded-lg border border-gray-400 my-2"
          ></textarea>
        </div>
        {/* Always show save buttons */}
        <div className="flex items-center gap-4 my-4 justify-end">
          {saved && (
            <span className="text-sm text-green-600 flex items-center gap-1.5">
              <i className="fa-solid fa-circle-check" /> Saved!
            </span>
          )}
          <SubmissionButton type="button" onClick={handleCancel} variant="secondary" label="Reset" />
          <SubmissionButton type="submit" variant="primary" label={updating ? "Saving..." : "Save Changes"} loading={updating} disabled={updating} />
        </div>
      </form>
    </div>
  );
}

export default AboutForm;
