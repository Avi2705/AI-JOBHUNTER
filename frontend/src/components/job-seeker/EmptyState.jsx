import React from "react";
import { Link } from "react-router-dom";
import { FolderOpen, ArrowRight } from "lucide-react";

export default function EmptyState({
  title = "No items found",
  description = "There are no entries to display right now.",
  actionText = "",
  actionLink = "",
  onActionClick = null,
  icon: Icon = FolderOpen,
  className = "",
}) {
  return (
    <div
      className={`gaming-card p-10 text-center flex flex-col items-center justify-center my-6 ${className}`}
    >
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mb-4 border border-indigo-500/30">
          <Icon size={32} />
        </div>
      )}
      <h3 className="font-display font-bold text-white text-lg mb-2">{title}</h3>
      <p className="text-surface-400 text-sm max-w-md mx-auto mb-6 leading-relaxed">
        {description}
      </p>

      {actionText && actionLink && (
        <Link to={actionLink} className="btn-neon inline-flex items-center gap-2">
          {actionText}
          <ArrowRight size={15} />
        </Link>
      )}

      {actionText && onActionClick && !actionLink && (
        <button onClick={onActionClick} className="btn-neon inline-flex items-center gap-2">
          {actionText}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}
