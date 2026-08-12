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
    }, wrapRef.current || undefined);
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
      className="min-h-screen flex items-center justify-center px-4 py-6 sm:py-8 relative overflow-hidden bg-[#FFFFFF] text-[#0F172A]"
    >
      {/* Card container */}
      <div className="relative w-full max-w-4xl flex flex-col md:flex-row overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">

        {/* ── Left panel (Light Slate Surface Section) ────────────────── */}
        <div
          ref={leftRef}
          className="hidden md:flex flex-col justify-between p-10 md:w-[44%] relative overflow-hidden bg-[#F8FAFC] border-r border-slate-200 text-[#0F172A]"
        >
          <div className="relative">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 mb-12 group">
              <div className="w-10 h-10 rounded-xl bg-[#F59E0B] flex items-center justify-center shadow-md">
                <Briefcase size={18} className="text-[#0F172A]" />
              </div>
              <span className="font-display font-bold text-[#0F172A] text-lg">
                AI <span className="text-[#EA580C]">Job Hunter</span>
              </span>
            </Link>

            <h2 className="text-3xl font-display font-bold text-[#0F172A] leading-tight mb-3">
              Welcome<br />Back
            </h2>
            <p className="text-[#334155] text-sm leading-relaxed mb-10 font-medium">
              Access your personalised job feed, AI match scores, and apply with one click.
            </p>

            <ul className="space-y-3.5">
              {FEATURES.map((f) => (
                <li key={f.text} className="flex items-center gap-3 text-sm text-[#334155] font-medium">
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
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm">
                <p className="text-xl font-display font-bold text-[#EA580C]">{s.val}</p>
                <p className="text-[11px] text-[#64748B] font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: form (White Card Surface) ────────────────── */}
        <div ref={cardRef} className="flex-1 p-8 sm:p-10 bg-white">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 md:hidden">
            <div className="w-8 h-8 rounded-xl bg-[#F59E0B] flex items-center justify-center">
              <Briefcase size={15} className="text-[#0F172A]" />
            </div>
            <span className="font-display font-bold text-[#0F172A]">AI Job Hunter</span>
          </Link>

          <h1 className="text-2xl font-display font-bold text-[#0F172A] mb-1">Sign In</h1>
          <p className="text-[#64748B] text-sm mb-8">Enter your credentials to continue</p>

          {/* OAuth */}
          {enabledProviders.length > 0 && (
            <div className="space-y-2.5 mb-6">
              {enabledProviders.map((p) => (
                <button
                  key={p.key}
                  onClick={() => handleOAuth(p.key)}
                  className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl border border-slate-200 bg-slate-100 hover:border-[#F59E0B] text-sm font-semibold text-[#0F172A] transition-all duration-200"
                >
                  <span className="text-[#EA580C]">{p.icon}</span>
                  {p.label}
                </button>
              ))}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-[#64748B]">or sign in with email</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EA580C]" size={16} />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-[#0F172A] placeholder-slate-400 text-sm outline-none focus:border-[#F59E0B] focus:bg-white transition-all font-medium"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EA580C]" size={16} />
              <input
                type={showPw ? "text" : "password"}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-slate-100 text-[#0F172A] placeholder-slate-400 text-sm outline-none focus:border-[#F59E0B] focus:bg-white transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#EA580C] transition-colors"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Forgot */}
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-[#EA580C] hover:underline font-bold">
                Forgot password?
              </Link>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                <AlertCircle size={15} className="shrink-0 text-rose-500" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="bg-[#F59E0B] hover:bg-[#EA580C] hover:text-white text-[#0F172A] w-full py-3 flex items-center justify-center gap-2 text-sm font-bold rounded-xl mt-1 transition-colors shadow-md"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-[#0F172A]/30 border-t-[#0F172A] rounded-full animate-spin" /> Signing in…</>
              ) : (
                <><Sparkles size={14} /> Sign In <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#64748B] mt-6">
            New to JobHunter?{" "}
            <Link to="/signup" className="text-[#EA580C] font-bold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
