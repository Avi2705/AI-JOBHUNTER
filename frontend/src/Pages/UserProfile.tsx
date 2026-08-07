import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import EditProfile    from "../components/UserProfile/EditProfile";
import UpdateResume   from "../components/UserProfile/UpdateResume";
import ResumeAnalysis from "../components/UserProfile/ResumeAnalysis";

const TABS = [
  { key: "editProfile", label: "Profile",      icon: "fa-user"                },
  { key: "resume",      label: "Resume / CV",  icon: "fa-file-lines"          },
  { key: "analysis",    label: "AI Analysis",  icon: "fa-wand-magic-sparkles" },
];

export default function UserProfile() {
  const navigate   = useNavigate();
  const { userData } = useAppSelector((s) => s.auth);
  const [tab, setTab] = useState("editProfile");

  if (userData?.role === "employer") return <Navigate to="/" replace />;

  return (
    <div className="mt-20 min-h-screen bg-base-200">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              Manage your profile, resume and AI career tools
            </p>
          </div>
          <button
            onClick={() => navigate(`/user/${userData?._id}`)}
            className="btn btn-outline btn-sm gap-2"
          >
            <i className="fa-solid fa-eye" /> View Public Profile
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 border-b border-base-300">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.key
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <i className={`fa-solid ${t.icon} text-xs`} />
              {t.label}
              {t.key === "analysis" && (
                <span className="ml-1 badge badge-primary badge-xs">AI</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="bg-white border border-base-200 rounded-b-2xl shadow-sm min-h-[400px]">
          {tab === "editProfile" && <EditProfile />}
          {tab === "resume"      && <UpdateResume />}
          {tab === "analysis"    && <ResumeAnalysis />}
        </div>
      </div>
    </div>
  );
}
