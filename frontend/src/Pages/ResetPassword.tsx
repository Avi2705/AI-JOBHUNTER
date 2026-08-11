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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to Sign In
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Set New Password</h1>
          <p className="text-sm text-gray-300">Please enter your new password below.</p>
        </div>

        {success ? (
          <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-2xl p-5 text-center space-y-3">
            <CheckCircle2 size={36} className="text-emerald-400 mx-auto" />
            <p className="font-semibold text-emerald-200 text-sm">Your password has been reset successfully!</p>
            <p className="text-xs text-emerald-300">Redirecting to login page…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!token && (
              <div className="flex items-center gap-2 p-3 bg-amber-500/20 text-amber-200 rounded-xl text-xs">
                <AlertCircle size={16} /> No reset token found in URL.
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                className="input input-bordered w-full pl-10 pr-10 py-2.5 bg-white/10 text-white placeholder-gray-400 focus:bg-white/20 focus:outline-none rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type={showPw ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="input input-bordered w-full pl-10 pr-10 py-2.5 bg-white/10 text-white placeholder-gray-400 focus:bg-white/20 focus:outline-none rounded-xl text-sm"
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
              disabled={loading || !token}
              className="btn btn-primary w-full text-white font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all rounded-xl py-3 border-none disabled:opacity-50"
            >
              {loading ? <span className="loading loading-spinner loading-xs" /> : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
