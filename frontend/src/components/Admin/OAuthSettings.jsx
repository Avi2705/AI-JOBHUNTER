import React, { useEffect, useState } from "react";
import { adminService } from "../../services/adminService";

const PROVIDERS = [
  {
    key: "google",
    label: "Google",
    icon: "fa-brands fa-google",
    color: "text-red-500",
    bg: "bg-red-50",
    description: "Allow users to sign in with their Google account.",
    alwaysNote: null,
  },
  {
    key: "github",
    label: "GitHub",
    icon: "fa-brands fa-github",
    color: "text-gray-800",
    bg: "bg-gray-100",
    description: "Allow users to sign in with their GitHub account.",
    alwaysNote: "Requires GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "fa-brands fa-linkedin",
    color: "text-blue-600",
    bg: "bg-blue-50",
    description: "Allow users to sign in with their LinkedIn account.",
    alwaysNote: "Requires LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env",
  },
];

export default function OAuthSettings() {
  const [settings, setSettings] = useState({ google: { enabled: true }, github: { enabled: false }, linkedin: { enabled: false } });
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(null); // provider key being saved
  const [toast,    setToast]    = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await adminService.getOAuthSettings();
      if (res?.data) setSettings(res.data);
    } catch (err) {
      console.error("OAuth settings fetch failed:", err);
    }
    setLoading(false);
  };

  const toggleProvider = async (provider, enabled) => {
    setSaving(provider);
    try {
      const res = await adminService.updateOAuthSettings({ [provider]: { enabled } });
      if (res?.data) {
        setSettings(res.data);
        setToast({ type: "success", msg: `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth ${enabled ? "enabled" : "disabled"} successfully.` });
      }
    } catch (err) {
      setToast({ type: "error", msg: err?.message || "Failed to update setting." });
    }
    setSaving(null);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
          <i className="fa-solid fa-key text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-base">OAuth Login Providers</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Control which social login methods are available to users.
          </p>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`alert mb-4 py-2 text-sm ${toast.type === "success" ? "alert-success" : "alert-error"}`}>
          <i className={`fa-solid ${toast.type === "success" ? "fa-check-circle" : "fa-circle-xmark"}`} />
          {toast.msg}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse h-20 bg-base-200 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {PROVIDERS.map((p) => {
            const isEnabled = settings[p.key]?.enabled ?? false;
            const isSaving  = saving === p.key;

            return (
              <div
                key={p.key}
                className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-all ${
                  isEnabled ? "border-primary/30 bg-blue-50/40" : "border-base-200 bg-white"
                }`}
              >
                {/* Left */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${p.bg}`}>
                    <i className={`${p.icon} text-xl ${p.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-800 text-sm">{p.label}</p>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        isEnabled
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {isEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{p.description}</p>
                    {p.alwaysNote && !isEnabled && (
                      <p className="text-xs text-yellow-600 mt-0.5">
                        <i className="fa-solid fa-triangle-exclamation mr-1" />
                        {p.alwaysNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Toggle */}
                <div className="flex items-center gap-2 shrink-0">
                  {isSaving && (
                    <span className="loading loading-spinner loading-xs text-primary" />
                  )}
                  <input
                    type="checkbox"
                    className="toggle toggle-primary toggle-sm"
                    checked={isEnabled}
                    disabled={isSaving}
                    onChange={(e) => toggleProvider(p.key, e.target.checked)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-5 leading-relaxed">
        <i className="fa-solid fa-circle-info mr-1" />
        Changes take effect immediately. Ensure OAuth credentials are set in your <code className="bg-base-200 px-1 rounded">.env</code> file before enabling a provider.
      </p>
    </div>
  );
}
