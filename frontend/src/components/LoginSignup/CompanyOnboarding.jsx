import React, { useEffect, useState } from "react";
import InputField from "../../components/Common/FormComponents/InputField";
import TextArea from "../Common/FormComponents/TextArea";
import SubmissionButton from "../Common/Buttons/SubmissionButton";
import CompanySearch from "../Common/CompanySearch";
import { userService } from "../../services/userService";
import { useNavigate } from "react-router-dom";
import useUpdateUserData from "../../hooks/useUpdateUserData";

function CompanyOnboarding() {
  const updateUserData = useUpdateUserData();
  const [companyProfile, setCompanyProfile] = useState({
    companyName: "",
    companyDescription: "",
    contactNumber: "",
    address: {
      city: "",
      state: "",
      country: "",
    },
    companySize: {
      from: "",
      to: "",
    },
    companyLogo:
      "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg",
    companySocialProfiles: {
      linkedIn: "",
      twitter: "",
      portfolioWebsite: "",
    },
  });
  const [showDropdown, setShowDropdown] = useState(true);
  const navigate = useNavigate();
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setCompanyProfile((prevProfile) => ({
        ...prevProfile,
        [parent]: {
          ...prevProfile[parent],
          [child]: value,
        },
      }));
    } else {
      setCompanyProfile((prevProfile) => ({
        ...prevProfile,
        [name]: value,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // ── Build a clean payload matching the Zod schema ──────────────────────
    const payload = {
      doneOnboarding: true,
    };

    // companyName
    if (companyProfile.companyName)
      payload.companyName = companyProfile.companyName;

    // companyDescription → companyDescription
    if (companyProfile.companyDescription)
      payload.companyDescription = companyProfile.companyDescription;

    // contactNumber
    if (companyProfile.contactNumber)
      payload.contactNumber = companyProfile.contactNumber;

    // companyLogo
    if (companyProfile.companyLogo)
      payload.companyLogo = companyProfile.companyLogo;

    // companySize: convert { from, to } object → "from-to" string
    const sizeFrom = companyProfile.companySize.from?.toString().trim();
    const sizeTo   = companyProfile.companySize.to?.toString().trim();
    if (sizeFrom || sizeTo) {
      payload.companySize = sizeFrom && sizeTo ? `${sizeFrom}-${sizeTo}` : sizeFrom || sizeTo;
    }

    // address — flatten to location string
    const cityParts = [companyProfile.address.city, companyProfile.address.state, companyProfile.address.country]
      .filter(Boolean).join(", ");
    if (cityParts) payload.location = cityParts;

    // companySocialProfiles — only include non-empty values that are valid URLs
    // Note: Zod schema uses "linkedin" (lowercase), not "linkedIn"
    const social = {};
    const ensureUrl = (val) => {
      if (!val) return "";
      // If it's just a domain like "acme.com", prepend https://
      if (!val.startsWith("http")) return `https://${val}`;
      return val;
    };

    const linkedin  = ensureUrl(companyProfile.companySocialProfiles.linkedIn || "");
    const twitter   = ensureUrl(companyProfile.companySocialProfiles.twitter   || "");
    const portfolio = ensureUrl(companyProfile.companySocialProfiles.portfolioWebsite || "");

    if (linkedin)  social.linkedin         = linkedin;
    if (twitter)   social.twitter          = twitter;
    if (portfolio) social.portfolioWebsite = portfolio;

    if (Object.keys(social).length > 0) payload.companySocialProfiles = social;

    updateData(payload);
  };

  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState("");

  const updateData = async (data) => {
    setSubmitting(true);
    setError("");
    try {
      const res = await userService.updateUserProfile(data);
      if (res.statusCode === 200) {
        // CRITICAL: refresh Redux so doneOnboarding = true in global state
        // Without this, JobPosting.tsx still sees doneOnboarding as false
        await updateUserData();
        navigate("/dashboard/home");
      }
    } catch (err) {
      console.error("Onboarding error:", err);
      setError(err?.message || "Failed to save profile. Please try again.");
    }
    setSubmitting(false);
  };

  const handleDropdown = (item) => {
    handleCompanyInput(item);
    setShowDropdown(!showDropdown);
  };

  const handleCompanyInput = (company) => {
    const { name, logo, domain } = company;

    setCompanyProfile((prevProfile) => ({
      ...prevProfile,
      companyName: name,
      companyLogo:
        logo ||
        "https://photos.wellfound.com/startups/i/267839-22e9550a168c9834c67a3e55e2577688-medium_jpg.jpg?buster=1677467708",
      companySocialProfiles: {
        ...prevProfile.companySocialProfiles,
        portfolioWebsite: domain,
      },
    }));
  };

  return (
    <div className="min-h-screen bg-base-200 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-bold text-3xl text-gray-900">Complete your company profile</h2>
          <p className="text-gray-500 mt-2">Find the best fit for your organisation among thousands of talents</p>
        </div>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-sm border border-base-200 p-8 space-y-8"
      >
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-700 pb-2 border-b border-base-200">Company Information</h2>
          <div>
            <div className={showDropdown ? "" : "hidden"}>
              <CompanySearch
                label="Select company"
                handleDropdown={handleDropdown}
                width={"w-full "}
              />
            </div>
            <div className={!showDropdown ? "" : "hidden"}>
              <div className="flex justify-between items-center my-2.5 p-2 bg-white rounded-md shadow-sm border">
                <div className="flex items-center ">
                  <img
                    src={companyProfile.companyLogo}
                    alt={companyProfile.companyName}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <span className="font-semibold">
                    {companyProfile.companyName}
                  </span>
                </div>
                <i
                  className="fa-solid fa-x text-gray-400 hover:cursor-pointer mr-3 text-xs"
                  onClick={() => handleDropdown({ name: "", logo: "" })}
                ></i>
              </div>
            </div>
          </div>
          <TextArea
            label="Company Description"
            id="companyDescription"
            value={companyProfile.companyDescription}
            onChange={handleChange}
            placeholder="Enter company description"
          />
          <InputField
            label="Contact Number"
            id="contactNumber"
            value={companyProfile.contactNumber}
            onChange={handleChange}
            placeholder="+91 1234567890"
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-700 pb-2 border-b border-base-200">Address</h2>
          <div className="flex gap-3 justify-between">
            <InputField
              label="City"
              id="address.city"
              value={companyProfile.address.city}
              onChange={handleChange}
              placeholder="Enter city"
            />
            <InputField
              label="State"
              id="address.state"
              value={companyProfile.address.state}
              onChange={handleChange}
              placeholder="Enter state"
            />
            <InputField
              label="Country"
              id="address.country"
              value={companyProfile.address.country}
              onChange={handleChange}
              placeholder="Enter country"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-700 pb-2 border-b border-base-200">Company Size</h2>
          <div className="flex gap-16">
            <InputField
              label="Company Size From"
              id="companySize.from"
              value={companyProfile.companySize.from}
              onChange={handleChange}
              placeholder="Enter company size (from)"
            />
            <InputField
              label="Company Size To"
              id="companySize.to"
              value={companyProfile.companySize.to}
              onChange={handleChange}
              placeholder="Enter company size (to)"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-700 pb-2 border-b border-base-200">Online Presence</h2>

          <InputField
            label="LinkedIn"
            id="companySocialProfiles.linkedIn"
            value={companyProfile.companySocialProfiles.linkedIn}
            onChange={handleChange}
            placeholder="https://www.linkedin.com/company/username"
          />
          <InputField
            label="Twitter"
            id="companySocialProfiles.twitter"
            value={companyProfile.companySocialProfiles.twitter}
            onChange={handleChange}
            placeholder="https://twitter.com/username"
          />
        </div>

        <SubmissionButton
          variant="primary"
          label={submitting ? "Saving…" : "Complete Setup"}
          type="submit"
          loading={submitting}
          disabled={submitting}
        />
        {error && (
          <div className="alert alert-error py-2 text-sm mt-2">
            <i className="fa-solid fa-circle-xmark mr-2" />
            {error}
          </div>
        )}
      </form>
      </div>
    </div>
  );
}

export default CompanyOnboarding;
