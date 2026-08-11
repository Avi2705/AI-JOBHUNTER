import React, { useState, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { Upload, FileText, X, Eye, Download, CheckCircle2, AlertCircle, RefreshCcw } from "lucide-react";
import { userService } from "../../services/userService";
import { toast } from "react-hot-toast";
import { Trash2 } from "lucide-react";
import Dialogbox from "../Dialogbox";
import useUpdateUserData from "../../hooks/useUpdateUserData";

const ACCEPTED = [".pdf"];
const MAX_MB   = 5;

function fmt(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UpdateResume() {
  const { userData }   = useSelector((s) => s.auth);
  const updateUserData = useUpdateUserData();

  const existingResume = userData?.userProfile?.resume ?? null;

  // Resolve the full URL — local /uploads/... paths need backend base prefix
  const resolveResumeUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const base = import.meta.env?.VITE_API_URL?.replace("/api/v1", "") ?? "http://localhost:8500";
    return `${base}${url}`;
  };

  const resolvedResume = resolveResumeUrl(existingResume);

  const [dragOver,  setDragOver]  = useState(false);
  const [dialog, setDialog] = useState({ isOpen: false, title: "", message: "", buttonText: "", onClose: null });
  const [file,      setFile]      = useState(null);
  const [progress,  setProgress]  = useState(0);   // 0–100
  const [uploading, setUploading] = useState(false);
  const [uploaded,  setUploaded]  = useState(false);
  const [error,     setError]     = useState("");
  const inputRef = useRef(null);

  const validate = (f) => {
    if (!f) return "No file selected.";
    const ext = "." + f.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED.includes(ext)) return `Only ${ACCEPTED.join(", ")} files are allowed.`;
    if (f.size > MAX_MB * 1024 * 1024) return `File must be under ${MAX_MB} MB.`;
    return null;
  };

  const pick = useCallback((f) => {
    const err = validate(f);
    if (err) { setError(err); return; }
    setError("");
    setUploaded(false);
    setProgress(0);
    setFile(f);
  }, []);

  const onInputChange = (e) => pick(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    pick(e.dataTransfer.files?.[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(10);
    setError("");
    try {
      const fd = new FormData();
      fd.append("resume", file);
      setProgress(40);
      await userService.uploadResumeFile(fd);
      setProgress(90);
      await updateUserData();
      setProgress(100);
      setUploaded(true);
      setFile(null);
    } catch (e) {
      setError(e?.message || "Upload failed. Please try again.");
      setProgress(0);
    }
    setUploading(false);
  };

  // Delete resume handler
  const handleDelete = async () => {
    setDialog({
      isOpen: true,
      title: "Delete Resume",
      message: "Are you sure you want to delete the current resume?",
      buttonText: "Delete",
      onClose: async () => {
        try {
          await userService.deleteResume();
          await updateUserData();
          toast.success("Resume deleted successfully");
        } catch (err) {
          toast.error(err?.message || "Failed to delete resume");
        }
      },
    });
  };

  const clearFile = () => {
    setFile(null);
    setProgress(0);
    setUploaded(false);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="font-display font-bold text-surface-900 text-lg mb-1">Resume / CV</h2>
      <p className="text-sm text-surface-500 mb-6">Upload your latest resume to improve your job matches.</p>

      {/* Existing resume */}
      {resolvedResume && !uploaded && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-4 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <FileText size={18} className="text-emerald-700" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-emerald-800 text-sm truncate">Current Resume</p>
            <p className="text-xs text-emerald-600 truncate">{resolvedResume.split("/").pop()}</p>
          </div>
          <a
            href={resolvedResume}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
          >
            <Eye size={14} /> Preview
          </a>
          <a
            href={resolvedResume}
            download
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
          >
            <Download size={14} /> Download
          </a>
          <button
            onClick={handleDelete}
            className="p-1.5 text-emerald-600 hover:text-red-600 transition-colors"
            title="Delete resume"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}

      {/* Success */}
      {uploaded && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 mb-5">
          <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
          <p className="text-sm font-semibold text-emerald-700">Resume uploaded successfully!</p>
        </div>
      )}

      {/* Drop zone */}
      {!file ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-2xl py-12 px-6 cursor-pointer transition-all ${
            dragOver
              ? "border-brand-400 bg-brand-50"
              : "border-surface-300 hover:border-brand-300 hover:bg-surface-50 bg-white"
          }`}
          aria-label="Upload resume"
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={onInputChange}
            className="hidden"
            aria-hidden="true"
          />
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
            dragOver ? "bg-brand-100" : "bg-surface-100"
          }`}>
            <Upload size={26} className={dragOver ? "text-brand-600" : "text-surface-400"} />
          </div>
          <p className="font-display font-bold text-surface-800 text-sm mb-1">
            {dragOver ? "Drop your resume here" : "Drag & drop your resume"}
          </p>
          <p className="text-xs text-surface-500 mb-4">or</p>
          <span className="px-5 py-2.5 rounded-xl btn-brand text-xs font-semibold">
            Choose File
          </span>
          <p className="text-xs text-surface-400 mt-3">
            {ACCEPTED.join(", ").toUpperCase()} — Max {MAX_MB} MB
          </p>
        </label>
      ) : (
        /* File selected */
        <div className="bg-white border border-surface-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
              <FileText size={18} className="text-brand-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-surface-800 text-sm truncate">{file.name}</p>
              <p className="text-xs text-surface-500">{fmt(file.size)}</p>
            </div>
            <button onClick={clearFile} aria-label="Remove file"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-surface-400 hover:bg-red-50 hover:text-danger transition-colors">
              <X size={15} />
            </button>
          </div>

          {/* Progress */}
          {uploading && (
            <div className="space-y-1.5">
              <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-surface-500 text-right">{progress}%</p>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={handleUpload} disabled={uploading}
              className="flex-1 flex items-center justify-center gap-2 btn-brand py-2.5 rounded-xl font-semibold text-sm">
              {uploading
                ? <><span className="loading loading-spinner loading-xs" /> Uploading…</>
                : <><Upload size={14}/> Upload Resume</>
              }
            </button>
            <button onClick={clearFile} disabled={uploading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-surface-200 text-surface-600 font-semibold text-sm hover:bg-surface-50 transition-colors">
                <RefreshCcw size={14}/>
                Change    </button>
          </div>
        </div>
      )}

      <Dialogbox
        isOpen={dialog.isOpen}
        setIsOpen={(v) => setDialog((d) => ({ ...d, isOpen: v }))}
        title={dialog.title}
        message={dialog.message}
        buttonText={dialog.buttonText}
        onClose={dialog.onClose}
      />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 mt-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-danger">
          <AlertCircle size={15} className="shrink-0" />
          {error}
        </div>
      )}

      <p className="text-xs text-surface-400 mt-5">
        Your resume is stored securely and shared only when you apply to a job.
      </p>
    </div>
  );
}
