import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { userService } from "../services/userService";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { toast } from "react-hot-toast";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await userService.resetPassword({ token, newPassword: password });
      setSuccess(true);
      toast.success("Password reset successfully!");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err: any) {
      setError(err?.message || "Failed to reset password. Token may have expired.");
      toast.error(err?.message || "Failed to reset password");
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
          <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Set New Password</h1>
          <p className="text-sm text-[#64748B]">Please enter your new password below.</p>
        </div>

        {success ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-3">
            <CheckCircle2 size={36} className="text-[#EA580C] mx-auto" />
            <p className="font-semibold text-[#0F172A] text-sm">Your password has been reset successfully!</p>
            <p className="text-xs text-[#EA580C] font-bold">Redirecting to login page…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!token && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-xs font-medium">
                <AlertCircle size={16} /> No reset token found in URL.
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EA580C]" size={18} />
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                className="w-full pl-10 pr-10 py-3 bg-slate-100 border border-slate-200 text-[#0F172A] placeholder-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none rounded-xl text-sm transition-all font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#EA580C]"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EA580C]" size={18} />
              <input
                type={showPw ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full pl-10 pr-10 py-3 bg-slate-100 border border-slate-200 text-[#0F172A] placeholder-slate-400 focus:border-[#F59E0B] focus:bg-white focus:outline-none rounded-xl text-sm transition-all font-medium"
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
              disabled={loading || !token}
              className="w-full text-[#0F172A] font-bold bg-[#F59E0B] hover:bg-[#EA580C] hover:text-white transition-all rounded-xl py-3 border-none disabled:opacity-50 shadow-md"
            >
              {loading ? <span className="loading loading-spinner loading-xs" /> : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
