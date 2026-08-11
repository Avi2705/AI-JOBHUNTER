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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to Sign In
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Reset your password</h1>
          <p className="text-sm text-gray-300">Enter the email linked to your account and we’ll send a secure reset link.</p>
        </div>

        {submitted ? (
          <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-2xl p-5 text-center space-y-3">
            <CheckCircle2 size={36} className="text-emerald-400 mx-auto" />
            <p className="font-semibold text-emerald-200 text-sm">If an account exists for this email, a password reset link has been sent.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input input-bordered w-full pl-10 pr-3 py-2.5 bg-white/10 text-white placeholder-gray-400 focus:bg-white/20 focus:outline-none rounded-xl text-sm"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-600/20 text-red-200 rounded-xl text-xs">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full text-white font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all rounded-xl py-3 border-none disabled:opacity-50"
            >
              {loading ? <span className="loading loading-spinner loading-xs" /> : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
