import React from "react";

/**
 * SubmissionButton — consistent form submit/cancel button.
 *
 * Props:
 *   variant: "primary" (default) | "secondary" | "ghost" | "danger"
 *   color: legacy prop — "black" maps to primary, "white" maps to secondary
 *   label: button text
 *   loading: show spinner
 *   disabled: disable button
 */
function SubmissionButton(props = {}) {
  const { color, variant, label, onClick, type = "button", className = "", loading = false, disabled = false } = props;
  // Map legacy color prop to variant
  const resolvedVariant = variant ?? (color === "white" ? "secondary" : "primary");

  const STYLES = {
    primary:   "bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:shadow-lg hover:shadow-indigo-500/40 hover:-translate-y-0.5",
    secondary: "bg-white/5 text-surface-300 border border-white/10 hover:bg-white/10 hover:text-white",
    ghost:     "bg-transparent text-surface-400 border border-white/8 hover:bg-white/5 hover:text-surface-200",
    danger:    "bg-rose-600/80 hover:bg-rose-600 text-white border border-rose-500/30",
  };

  const style = STYLES[resolvedVariant] ?? STYLES.primary;

  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed ${style} ${className ?? ""}`}
    >
      {loading && <span className="loading loading-spinner loading-xs" />}
      {label}
    </button>
  );
}

export default SubmissionButton;
