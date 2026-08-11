import React from "react";
import { AlertTriangle } from "../ui/Icons";

/**
 * ErrorState — friendly error display with retry
 */
export default function ErrorState({
  title   = "Something went wrong",
  message = "We couldn't load this content. Please try again.",
  onRetry,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}
      role="alert"
    >
      <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
        <AlertTriangle size={26} className="text-danger" />
      </div>
      <p className="font-display font-bold text-surface-800 text-base mb-2">{title}</p>
      <p className="text-surface-500 text-sm max-w-xs leading-relaxed mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 border-surface-200 text-surface-700 font-semibold text-sm hover:bg-surface-50 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
