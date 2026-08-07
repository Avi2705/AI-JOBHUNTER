import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userService } from "../../services/userService";
import useUpdateUserData from "../../hooks/useUpdateUserData";

const PW_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;

export default function Signup() {
  const navigate   = useNavigate();
  const updateUser = useUpdateUserData();

  const [role,    setRole]    = useState("jobSeeker");
  const [form,    setForm]    = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [showPw,  setShowPw]  = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!PW_PATTERN.test(form.password)) {
      setError("Password must have uppercase, lowercase, number and special character (@$!%*?&).");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const signupRes = await userService.signup({
        email:    form.email,
        password: form.password,
        role,
        userProfile: role === "employer" ? { companyName: form.name } : { name: form.name },
      });
      if (signupRes.statusCode !== 201) throw new Error(signupRes.message);

      await userService.login({ email: form.email, password: form.password });
      await updateUser();

      navigate(role === "jobSeeker" ? "/user-onboarding" : "/company-onboarding");
    } catch (err) {
      setError(err.message || "Sign up failed. Please try again.");
    }
    setLoading(false);
  };

  const isEmployer = role === "employer";

  return (
    <div className="min-h-screen bg-base-200 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 rounded-full" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full" />

        <div className="relative text-white max-w-sm text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <i className={`fa-solid ${isEmployer ? "fa-building" : "fa-user-tie"} text-3xl text-white`} />
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            {isEmployer ? "Start Hiring Top Talent" : "Launch Your Career"}
          </h2>
          <p className="text-blue-100 text-lg">
            {isEmployer
              ? "Post jobs and connect with millions of candidates across India."
              : "Create your profile and apply to 500+ jobs with one click."}
          </p>

          <div className="mt-8 space-y-3 text-left">
            {(isEmployer
              ? ["Post unlimited jobs", "AI-powered candidate ranking", "Free applicant tracking", "Company branding page"]
              : ["AI job match score", "One-click applications", "Resume builder", "Salary insights upfront"]
            ).map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-green-400 rounded-full flex items-center justify-center shrink-0">
                  <i className="fa-solid fa-check text-white text-xs" />
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-briefcase text-white text-sm" />
            </div>
            <span className="font-bold text-xl text-gray-800">JobHunter</span>
          </Link>

          <div className="bg-white rounded-2xl shadow-sm border border-base-200 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
            <p className="text-gray-500 text-sm mb-6">Join thousands finding their dream job</p>

            {/* Role toggle */}
            <div className="flex rounded-xl border border-gray-200 p-1 mb-6 bg-gray-50">
              {[
                { value: "jobSeeker", label: "Job Seeker", icon: "fa-user" },
                { value: "employer",  label: "Employer",   icon: "fa-building" },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    role === r.value
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-white"
                  }`}
                >
                  <i className={`fa-solid ${r.icon} text-xs`} />
                  {r.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">
                    {isEmployer ? "Company Name" : "Full Name"}
                  </span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className={`fa-solid ${isEmployer ? "fa-building" : "fa-user"} text-sm`} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder={isEmployer ? "Acme Corp" : "John Doe"}
                    className="input input-bordered w-full pl-9 focus:input-primary"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">Email address</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-envelope text-sm" />
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="input input-bordered w-full pl-9 focus:input-primary"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">Password</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-lock text-sm" />
                  </span>
                  <input
                    type={showPw ? "text" : "password"}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min 6 chars with A-Z, 0-9, @$!%*?&"
                    className="input input-bordered w-full pl-9 pr-10 focus:input-primary"
                  />
                  <button type="button" onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <i className={`fa-solid ${showPw ? "fa-eye-slash" : "fa-eye"} text-sm`} />
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text font-medium text-gray-700">Confirm Password</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-lock text-sm" />
                  </span>
                  <input
                    type={showPw ? "text" : "password"}
                    name="confirm"
                    required
                    value={form.confirm}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className="input input-bordered w-full pl-9 focus:input-primary"
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="alert alert-error py-2 text-sm">
                  <i className="fa-solid fa-circle-xmark" />
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn btn-primary w-full text-black mt-2">
                {loading
                  ? <><span className="loading loading-spinner loading-sm" /> Creating account…</>
                  : "Create Account"
                }
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
