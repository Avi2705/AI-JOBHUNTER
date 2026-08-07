import React from "react";

/**
 * SubmissionButton — consistent form submit/cancel button.
 *
 * Props:
 *   variant: "primary" (default) | "secondary" | "ghost"
 *   color: legacy prop — "black" maps to primary, "white" maps to secondary
 *   label: button text
 *   loading: show spinner
 *   disabled: disable button
 */
function SubmissionButton({ color, variant, label, onClick, type, className, loading, disabled }) {
  // Map legacy color prop to variant
  const resolvedVariant = variant ?? (color === "white" ? "secondary" : "primary");

  const STYLES = {
    primary:   "bg-blue-600 hover:bg-blue-700 text-white border-0",
    secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300",
    ghost:     "bg-transparent hover:bg-gray-100 text-gray-700 border border-gray-200",
    danger:    "bg-red-600 hover:bg-red-700 text-white border-0",
  };

  const style = STYLES[resolvedVariant] ?? STYLES.primary;

  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${style} ${className ?? ""}`}
    >
      {loading && <span className="loading loading-spinner loading-xs" />}
      {label}
    </button>
  );
}

export default SubmissionButton;
