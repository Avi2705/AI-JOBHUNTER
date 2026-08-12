import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { userService } from "../services/userService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await userService.forgotPassword(email.trim());
      setSubmitted(true);
      toast.success(res?.message || "If an account exists, a reset link has been sent.");
    } catch (err: any) {
      const message = err?.message || "We could not process your request right now.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] text-[#0F172A] p-4">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#EA580C] transition-colors font-medium">
          <ArrowLeft size={14} /> Back to Sign In
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Reset your password</h1>
          <p className="text-sm text-[#64748B]">Enter the email linked to your account and we’ll send a secure reset link.</p>
        </div>

        {submitted ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-3">
            <CheckCircle2 size={36} className="text-[#EA580C] mx-auto" />
            <p className="font-semibold text-[#0F172A] text-sm">If an account exists for this email, a password reset link has been sent.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EA580C]" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-3 bg-slate-100 border border-slate-200 text-[#0F172A] placeholder-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none rounded-xl text-sm transition-all font-medium"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                <AlertCircle size={16} className="shrink-0 text-rose-500" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full text-[#0F172A] font-bold bg-[#F59E0B] hover:bg-[#EA580C] hover:text-white transition-all rounded-xl py-3 border-none disabled:opacity-50 shadow-md"
            >
              {loading ? <span className="loading loading-spinner loading-xs" /> : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
