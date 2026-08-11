import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { FaGoogle } from "react-icons/fa";
import { Mail, Lock, Eye, EyeOff, AlertCircle, Briefcase, Sparkles, ArrowRight } from "lucide-react";
import axios from "axios";
import { gsap } from "gsap";

const FEATURES = [
  { icon: "🤖", text: "AI Match Score for every job" },
  { icon: "📄", text: "ATS Resume Analyzer" },
  { icon: "⚡", text: "One-click apply" },
  { icon: "🎯", text: "Personalised job feed" },
];

export default function Login() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const updateUser  = useUpdateUserData();
  const [searchParams] = useSearchParams();

  const [form,      setForm]     = useState({ email: "", password: "" });
  const [loading,   setLoading]  = useState(false);
  const [error,     setError]    = useState("");
  const [showPw,    setShowPw]   = useState(false);
  const [providers, setProviders] = useState({ google: false });

  const wrapRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);

  /* ── OAuth redirect handling ─────────────────────────── */
  useEffect(() => {
    const status = searchParams.get("oauth");
    const err    = searchParams.get("error");
    if (status === "success") {
      updateUser().then(() => navigate("/"));
    } else if (err) {
      setError(
        err === "provider_disabled"
          ? "This login method is currently disabled."
          : "Social login failed. Please try again."
      );
    }
  }, []); // eslint-disable-line

  /* ── Fetch enabled OAuth providers ──────────────────── */
  useEffect(() => {
    if (import.meta.env.VITE_OAUTH_ENABLED !== "true") return;
    axios.get("/api/v1/auth/providers")
      .then((res) => { if (res?.data?.data) setProviders(res.data.data); })
      .catch(() => {});
  }, []);

  /* ── GSAP entrance ───────────────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(leftRef.current,
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      );
      gsap.fromTo(cardRef.current,
        { y: 30, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.75, delay: 0.15, ease: "power3.out" }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  const handleChange  = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit  = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cleanForm = {
        email: form.email.trim(),
        password: form.password,
      };
      const res = await userService.login(cleanForm);
      if (res.statusCode !== 200) throw new Error(res.message);
      await updateUser();
      const user = await userService.getCurrentUser();
      const u    = user.data;
      const redirectTo = location.state?.from?.pathname || null;
      const fallback   =
        u.role === "admin"      ? "/admin"
        : u.role === "jobSeeker"
          ? (u.userProfile?.doneOnboarding ? "/" : "/user-onboarding")
          : (u.userProfile?.doneOnboarding ? "/dashboard/home" : "/company-onboarding");
      navigate(redirectTo && redirectTo !== "/login" ? redirectTo : fallback, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    }
    setLoading(false);
  };

  const handleOAuth = (provider) => { window.location.href = `/api/v1/auth/${provider}`; };
  const enabledProviders = [
    { key: "google", label: "Continue with Google", icon: <FaGoogle size={16} /> },
  ].filter((p) => providers[p.key]);

  return (
    <div
      ref={wrapRef}
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "var(--bg-void)" }}
    >
      {/* Ambient orbs */}
      <div className="absolute -top-40 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(79,70,229,0.15) 0%, transparent 70%)" }} />
      <div className="absolute -bottom-40 -left-32 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)" }} />
      <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />

      {/* Card container */}
      <div className="relative w-full max-w-4xl flex flex-col md:flex-row overflow-hidden rounded-3xl border border-white/8"
        style={{ background: "rgba(13,13,36,0.85)", backdropFilter: "blur(24px)" }}>

        {/* ── Left panel ────────────────────────────────── */}
        <div
          ref={leftRef}
          className="hidden md:flex flex-col justify-between p-10 md:w-[44%] relative overflow-hidden"
          style={{ background: "linear-gradient(145deg, rgba(79,70,229,0.2), rgba(124,58,237,0.15))" }}
        >
          <div className="absolute inset-0 dot-grid opacity-20" />
          <div className="absolute bottom-0 left-0 right-0 h-32"
            style={{ background: "linear-gradient(to top, rgba(13,13,36,0.6), transparent)" }} />

          <div className="relative">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 mb-12 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg">
                <Briefcase size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-white text-lg">
                AI <span className="gradient-text">Job Hunter</span>
              </span>
            </Link>

            <h2 className="text-3xl font-display font-bold text-white leading-tight mb-3">
              Welcome<br />Back
            </h2>
            <p className="text-[#a0a0c8] text-sm leading-relaxed mb-10">
              Access your personalised job feed, AI match scores, and apply with one click.
            </p>

            <ul className="space-y-3.5">
              {FEATURES.map((f) => (
                <li key={f.text} className="flex items-center gap-3 text-sm text-[#a0a0c8]">
                  <span className="text-base">{f.icon}</span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom stats strip */}
          <div className="relative grid grid-cols-2 gap-3 mt-10">
            {[
              { val: "500+", label: "Live Jobs" },
              { val: "8M+",  label: "Job Seekers" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <p className="text-xl font-display font-bold gradient-text">{s.val}</p>
                <p className="text-[11px] text-[#5a5a80] mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: form ────────────────────────────────── */}
        <div ref={cardRef} className="flex-1 p-8 sm:p-10">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 md:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center">
              <Briefcase size={15} className="text-white" />
            </div>
            <span className="font-display font-bold text-white">AI Job Hunter</span>
          </Link>

          <h1 className="text-2xl font-display font-bold text-white mb-1">Sign In</h1>
          <p className="text-[#5a5a80] text-sm mb-8">Enter your credentials to continue</p>

          {/* OAuth */}
          {enabledProviders.length > 0 && (
            <div className="space-y-2.5 mb-6">
              {enabledProviders.map((p) => (
                <button
                  key={p.key}
                  onClick={() => handleOAuth(p.key)}
                  className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-indigo-500/30 text-sm font-semibold text-white transition-all duration-200"
                >
                  <span className="text-rose-400">{p.icon}</span>
                  {p.label}
                </button>
              ))}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-white/8" />
                <span className="text-xs text-[#5a5a80]">or sign in with email</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400" size={16} />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-500/20 bg-[#111128] text-white placeholder-slate-400 text-sm outline-none focus:border-indigo-500 focus:bg-[#161638] transition-all"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400" size={16} />
              <input
                type={showPw ? "text" : "password"}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-indigo-500/20 bg-[#111128] text-white placeholder-slate-400 text-sm outline-none focus:border-indigo-500 focus:bg-[#161638] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5a5a80] hover:text-indigo-300 transition-colors"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Forgot */}
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                Forgot password?
              </Link>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
                <AlertCircle size={15} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-neon w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold rounded-xl mt-1"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</>
              ) : (
                <><Sparkles size={14} /> Sign In <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#5a5a80] mt-6">
            New to JobHunter?{" "}
            <Link to="/signup" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
