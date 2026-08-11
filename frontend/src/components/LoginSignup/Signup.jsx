import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";
import { Mail, Users, Building2, Lock, Eye, EyeOff, AlertCircle, Briefcase, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { gsap } from "gsap";

const PW_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;

const SEEKER_PERKS  = ["AI job matching", "ATS resume scorer", "One-click apply", "Salary insights"];
const EMPLOYER_PERKS = ["Post unlimited jobs", "AI candidate ranking", "Built-in ATS dashboard", "Free forever"];

export default function Signup() {
  const navigate   = useNavigate();
  const updateUser = useUpdateUserData();

  const [role,    setRole]    = useState("jobSeeker");
  const [form,    setForm]    = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [showPw,  setShowPw]  = useState(false);

  const wrapRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);

  const isEmployer = role === "employer";
  const perks      = isEmployer ? EMPLOYER_PERKS : SEEKER_PERKS;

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

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!PW_PATTERN.test(form.password)) {
      setError("Password must have uppercase, lowercase, number & special character.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const signupRes = await userService.signup({
        email: form.email.trim(),
        password: form.password,
        role,
        userProfile: isEmployer
          ? { companyName: form.name.trim() }
          : { name: form.name.trim() },
      });
      if (signupRes.statusCode !== 201) throw new Error(signupRes.message);
      await userService.login({ email: form.email.trim(), password: form.password });
      await updateUser();
      navigate(isEmployer ? "/company-onboarding" : "/user-onboarding");
    } catch (err) {
      setError(err.message || "Sign up failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div
      ref={wrapRef}
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "var(--bg-void)" }}
    >
      {/* Ambient orbs */}
      <div className="absolute -top-40 -left-32 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)" }} />
      <div className="absolute -bottom-40 -right-32 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(79,70,229,0.12) 0%, transparent 70%)" }} />
      <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />

      {/* Card container */}
      <div className="relative w-full max-w-4xl flex flex-col md:flex-row overflow-hidden rounded-3xl border border-white/8"
        style={{ background: "rgba(13,13,36,0.85)", backdropFilter: "blur(24px)" }}>

        {/* ── Left panel ────────────────────────────────── */}
        <div
          ref={leftRef}
          className="hidden md:flex flex-col justify-between p-10 md:w-[44%] relative overflow-hidden"
          style={{ background: "linear-gradient(145deg, rgba(124,58,237,0.2), rgba(79,70,229,0.15))" }}
        >
          <div className="absolute inset-0 dot-grid opacity-20" />
          <div className="absolute bottom-0 left-0 right-0 h-32"
            style={{ background: "linear-gradient(to top, rgba(13,13,36,0.6), transparent)" }} />

          <div className="relative">
            <Link to="/" className="flex items-center gap-2.5 mb-12">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg">
                <Briefcase size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-white text-lg">
                AI <span className="gradient-text">Job Hunter</span>
              </span>
            </Link>

            <h2 className="text-3xl font-display font-bold text-white leading-tight mb-3">
              {isEmployer ? "Hire Top\nTalent" : "Launch Your\nCareer"}
            </h2>
            <p className="text-[#a0a0c8] text-sm leading-relaxed mb-8">
              {isEmployer
                ? "Post jobs, find the perfect candidate and grow your team instantly."
                : "Create a profile, get AI-matched jobs, and apply with one click."}
            </p>

            <ul className="space-y-3">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-[#a0a0c8]">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom badge */}
          <div className="relative mt-10 rounded-xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="text-sm font-bold gradient-text mb-0.5">
              {isEmployer ? "500+ companies hiring" : "8M+ job seekers registered"}
            </p>
            <p className="text-[11px] text-[#5a5a80]">Join them today — it's free</p>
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

          <h1 className="text-2xl font-display font-bold text-white mb-1">Create Account</h1>
          <p className="text-[#5a5a80] text-sm mb-7">Choose your role and get started</p>

          {/* Role toggle */}
          <div className="flex rounded-xl border border-white/8 bg-white/3 p-1 mb-7">
            {[
              { value: "jobSeeker", label: "Job Seeker", icon: <Users size={14} /> },
              { value: "employer",  label: "Employer",   icon: <Building2 size={14} /> },
            ].map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  role === r.value
                    ? "bg-gradient-to-r from-indigo-600 to-violet-700 text-white shadow-md"
                    : "text-[#5a5a80] hover:text-[#a0a0c8]"
                }`}
              >
                {r.icon}
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name / Company */}
            <div className="relative">
              {isEmployer
                ? <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400" size={16} />
                : <Users     className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400" size={16} />
              }
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder={isEmployer ? "Company name (e.g. Acme Corp)" : "Full name (e.g. John Doe)"}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-500/20 bg-[#111128] text-white placeholder-slate-400 text-sm outline-none focus:border-indigo-500 focus:bg-[#161638] transition-all"
              />
            </div>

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
                placeholder="Min 6 chars with A-Z, 0-9, @$!%*?&"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-indigo-500/20 bg-[#111128] text-white placeholder-slate-400 text-sm outline-none focus:border-indigo-500 focus:bg-[#161638] transition-all"
              />
              <button type="button" onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5a5a80] hover:text-indigo-300 transition-colors">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Confirm password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400" size={16} />
              <input
                type={showPw ? "text" : "password"}
                name="confirm"
                required
                value={form.confirm}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-indigo-500/20 bg-[#111128] text-white placeholder-slate-400 text-sm outline-none focus:border-indigo-500 focus:bg-[#161638] transition-all"
              />
              <button type="button" onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5a5a80] hover:text-indigo-300 transition-colors">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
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
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</>
              ) : (
                <><Sparkles size={14} /> Create Account <ArrowRight size={14} /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#5a5a80] mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
