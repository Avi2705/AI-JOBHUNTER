import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { api_url } from "../../../config";

const OAUTH_PROVIDERS = [
  {
    key: "google",
    label: "Continue with Google",
    icon: "fa-brands fa-google",
    iconColor: "text-red-500",
    border: "border-red-200 hover:border-red-400 hover:bg-red-50",
  },
  {
    key: "github",
    label: "Continue with GitHub",
    icon: "fa-brands fa-github",
    iconColor: "text-gray-800",
    border: "border-gray-300 hover:border-gray-500 hover:bg-gray-50",
  },
  {
    key: "linkedin",
    label: "Continue with LinkedIn",
    icon: "fa-brands fa-linkedin",
    iconColor: "text-blue-600",
    border: "border-blue-200 hover:border-blue-500 hover:bg-blue-50",
  },
];

export default function Login() {
  const navigate   = useNavigate();
  const updateUser = useUpdateUserData();
  const [searchParams] = useSearchParams();

  const [form,       setForm]       = useState({ email: "", password: "" });
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [showPw,     setShowPw]     = useState(false);
  const [providers,  setProviders]  = useState({ google: false, github: false, linkedin: false });

  // Handle OAuth redirect result (?oauth=success or ?error=...)
  useEffect(() => {
    const oauthStatus = searchParams.get("oauth");
    const oauthError  = searchParams.get("error");
    if (oauthStatus === "success") {
      updateUser().then(() => navigate("/"));
    } else if (oauthError) {
      setError(
        oauthError === "provider_disabled"
          ? "This login method is currently disabled. Please use email/password."
          : "Social login failed. Please try again."
      );
    }
  }, []);

  // Fetch enabled OAuth providers from backend — only if OAuth is enabled
  // VITE_OAUTH_ENABLED=true in frontend/.env activates social login buttons
  useEffect(() => {
    if (import.meta.env.VITE_OAUTH_ENABLED !== "true") return;
    const backendBase = (api_url ?? "http://localhost:8500/api/v1").replace(/\/api\/v1\/?$/, "");
    fetch(`${backendBase}/api/v1/auth/providers`, { credentials: "include" })
      .then((r) => r.json())
      .then((res) => { if (res?.data) setProviders(res.data); })
      .catch(() => {});
  }, []);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await userService.login(form);
      if (res.statusCode !== 200) throw new Error(res.message);
      await updateUser();
      const user = await userService.getCurrentUser();
      const u = user.data;
      if (u.role === "admin") navigate("/admin");
      else if (u.role === "jobSeeker") navigate(u.userProfile?.doneOnboarding ? "/" : "/user-onboarding");
      else navigate(u.userProfile?.doneOnboarding ? "/dashboard/home" : "/company-onboarding");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    }
    setLoading(false);
  };

  const handleOAuth = (provider) => {
    const backendBase = (api_url ?? "http://localhost:8500/api/v1").replace(/\/api\/v1\/?$/, "");
    window.location.href = `${backendBase}/api/v1/auth/${provider}`;
  };

  const enabledProviders = OAUTH_PROVIDERS.filter((p) => providers[p.key]);

  return (
    <div className="min-h-screen bg-base-200 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/10 rounded-full" />
        <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-white/10 rounded-full" />
        <div className="relative text-center text-white max-w-sm">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-briefcase text-3xl text-white" />
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">Find Your Perfect Job Today</h2>
          <p className="text-blue-100 text-lg mb-10">
            500+ companies hiring across India. Your next opportunity is one click away.
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            {[
              { icon: "fa-bolt",              label: "Quick Apply",    sub: "One-click applications"  },
              { icon: "fa-chart-line",        label: "AI Match Score", sub: "Know your job fit"       },
              { icon: "fa-wand-magic-sparkles",label: "ATS Scorer",   sub: "Optimise your resume"    },
              { icon: "fa-route",             label: "Career Path",    sub: "AI gap analysis"         },
            ].map((f) => (
              <div key={f.label} className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                  <i className={`fa-solid ${f.icon} text-sm text-white`} />
                </div>
                <div>
                  <p className="text-sm font-semibold">{f.label}</p>
                  <p className="text-xs text-blue-200">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-briefcase text-white text-sm" />
            </div>
            <span className="font-bold text-xl text-gray-800">JobHunter</span>
          </Link>

          <div className="bg-white rounded-2xl shadow-sm border border-base-200 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
            <p className="text-gray-500 text-sm mb-6">Sign in to continue your job search</p>

            {/* OAuth buttons — only show enabled providers */}
            {enabledProviders.length > 0 && (
              <div className="flex flex-col gap-2.5 mb-5">
                {enabledProviders.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => handleOAuth(p.key)}
                    className={`flex items-center justify-center gap-3 w-full py-2.5 rounded-xl border bg-white text-sm font-medium text-black-700 transition ${p.border}`}
                  >
                    <i className={`${p.icon} text-lg ${p.iconColor}`} />
                    {p.label}
                  </button>
                ))}
                <div className="divider text-xs text-gray-400 my-1">or sign in with email</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">Email address</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-envelope text-sm" />
                  </span>
                  <input type="email" name="email" required value={form.email} onChange={handleChange}
                    placeholder="you@example.com"
                    className="input input-bordered w-full pl-9 focus:input-primary" />
                </div>
              </div>

              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">Password</span>
                  <a href="#" className="label-text-alt text-primary hover:underline">Forgot password?</a>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-lock text-sm" />
                  </span>
                  <input type={showPw ? "text" : "password"} name="password" required
                    value={form.password} onChange={handleChange}
                    placeholder="Enter your password"
                    className="input input-bordered w-full pl-9 pr-10 focus:input-primary" />
                  <button type="button" onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <i className={`fa-solid ${showPw ? "fa-eye-slash" : "fa-eye"} text-sm`} />
                  </button>
                </div>
              </div>

              {error && (
                <div className="alert alert-error py-2 text-sm">
                  <i className="fa-solid fa-circle-xmark" />{error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary w-full text-black mt-2">
                {loading ? <><span className="loading loading-spinner loading-sm" /> Signing in…</> : "Sign In"}
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-6">
              New to JobHunter?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
