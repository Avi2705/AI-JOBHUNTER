import React from "react";
import { Link } from "react-router-dom";

/**
 * EmptyState — used for no results, no saved jobs, no profile data, etc.
 *
 * Props:
 *   icon:     JSX element (Lucide icon recommended, size 40)
 *   title:    Main heading
 *   desc:     Supporting text
 *   ctaLabel: Button/link label
 *   ctaTo:    React Router path (uses <Link>)
 *   ctaOnClick: Callback (uses <button>)
 */
export default function EmptyState(props = {}) {
  const {
    icon,
    title,
    desc,
    ctaLabel,
    ctaTo,
    ctaOnClick,
    className = "",
  } = props;
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}
      role="status"
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-surface-100 flex items-center justify-center mb-5 text-surface-400">
          {icon}
        </div>
      )}
      <p className="font-display font-bold text-surface-800 text-lg mb-2">{title}</p>
      {desc && (
        <p className="text-surface-500 text-sm max-w-xs leading-relaxed mb-6">{desc}</p>
      )}
      {ctaLabel && ctaTo && (
        <Link
          to={ctaTo}
          className="inline-flex items-center gap-2 btn-brand px-6 py-2.5 rounded-xl text-sm font-semibold"
        >
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && ctaOnClick && (
        <button
          onClick={ctaOnClick}
          className="inline-flex items-center gap-2 btn-brand px-6 py-2.5 rounded-xl text-sm font-semibold"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
