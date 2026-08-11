import React, { useState } from "react";
import { FileText, Download, Eye, Upload, Trash2, Sparkles, CheckCircle, AlertCircle } from "lucide-react";

export default function ResumeCard({
  resumeUrl = "",
  atsScore = null,
  onUpload,
  onDelete,
  isUploading = false,
  className = "",
}) {
  const [dragOver, setDragOver] = useState(false);

  // Extract filename from URL
  const getFileName = () => {
    if (!resumeUrl) return "";
    try {
      const parts = resumeUrl.split("/");
      const raw = parts[parts.length - 1];
      return decodeURIComponent(raw.split("?")[0]) || "Resume.pdf";
    } catch {
      return "Resume.pdf";
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onUpload) {
      const formData = new FormData();
      formData.append("resume", file);
      onUpload(formData);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && onUpload) {
      const formData = new FormData();
      formData.append("resume", file);
      onUpload(formData);
    }
  };

  return (
    <div className={`gaming-card p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
          <FileText size={18} className="text-indigo-400" />
          Resume & ATS Score
        </h3>

        {atsScore !== null && atsScore !== undefined && (
          <span className="badge-ai flex items-center gap-1.5 px-3 py-1 text-xs">
            <Sparkles size={12} className="text-yellow-300" />
            ATS Score: {atsScore}/100
          </span>
        )}
      </div>

      {resumeUrl ? (
        <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <FileText size={24} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm truncate max-w-xs sm:max-w-md">
                {getFileName()}
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400 mt-0.5">
                <CheckCircle size={12} />
                <span>Resume active & verified</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-neon px-3 py-2 text-xs flex items-center gap-1.5"
            >
              <Eye size={14} />
              View
            </a>

            <a
              href={resumeUrl}
              download
              className="btn-ghost-neon px-3 py-2 text-xs flex items-center gap-1.5"
            >
              <Download size={14} />
              Download
            </a>

            <label className="btn-neon px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer">
              <Upload size={14} />
              Replace
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>

            {onDelete && (
              <button
                onClick={onDelete}
                className="p-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                title="Delete Resume"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`drop-zone ${dragOver ? "drag-over" : ""}`}
        >
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-3">
            <Upload size={24} />
          </div>
          <p className="font-semibold text-white text-sm mb-1">
            {isUploading ? "Uploading Resume..." : "Upload your Resume / CV"}
          </p>
          <p className="text-xs text-surface-400 mb-4 max-w-sm mx-auto">
            Supports PDF, DOC, DOCX files up to 5MB. AI will scan your skills & calculate your ATS score automatically.
          </p>
          <label className="btn-neon inline-flex items-center gap-2 cursor-pointer">
            <Upload size={14} />
            Browse File
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading}
            />
          </label>
        </div>
      )}
    </div>
  );
}
