const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

const BACKEND_BASE =
  (import.meta as any).env?.VITE_API_URL?.replace("/api/v1", "").replace(/\/$/, "") ??
  "http://localhost:8500";

/**
 * Returns a full absolute URL for user profile pictures and images.
 * Handles Cloudinary, base64 data URIs, backend relative paths (/uploads/...),
 * bare filenames (pfp_123.png), and null/undefined values.
 */
export const getProfilePictureUrl = (url?: string | null): string => {
  if (!url || typeof url !== "string") return DEFAULT_AVATAR;
  const trimmed = url.trim();
  if (!trimmed) return DEFAULT_AVATAR;

  // Full URLs, data URIs, or blob URIs
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads")) {
    return `${BACKEND_BASE}${trimmed}`;
  }
  if (trimmed.startsWith("uploads/")) {
    return `${BACKEND_BASE}/${trimmed}`;
  }
  if (trimmed.startsWith("profile-pictures/")) {
    return `${BACKEND_BASE}/uploads/${trimmed}`;
  }
  if (trimmed.startsWith("pfp_")) {
    return `${BACKEND_BASE}/uploads/profile-pictures/${trimmed}`;
  }

  return `${BACKEND_BASE}/${trimmed.replace(/^\/+/, "")}`;
};

/**
 * Returns a full absolute URL for company logos or general images.
 */
export const getImageUrl = (url?: string | null, fallback = ""): string => {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads")) {
    return `${BACKEND_BASE}${trimmed}`;
  }
  if (trimmed.startsWith("uploads/")) {
    return `${BACKEND_BASE}/${trimmed}`;
  }
  return `${BACKEND_BASE}/${trimmed.replace(/^\/+/, "")}`;
};

/**
 * Returns a full absolute URL for viewing uploaded resumes.
 * Always uses the stored URL directly via static file serving — avoids the API
 * endpoint which had disk path resolution issues on Windows.
 */
export const getResumeUrl = (url?: string | null, _userId?: string | null): string => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  // Cloudinary, full URLs, data URIs, blob URIs — serve as-is
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }

  // /uploads/resumes/resume_xxx.pdf  →  http://localhost:8500/uploads/resumes/resume_xxx.pdf
  if (trimmed.startsWith("/uploads")) {
    return `${BACKEND_BASE}${trimmed}`;
  }
  // uploads/resumes/resume_xxx.pdf
  if (trimmed.startsWith("uploads/")) {
    return `${BACKEND_BASE}/${trimmed}`;
  }
  // resumes/resume_xxx.pdf
  if (trimmed.startsWith("resumes/")) {
    return `${BACKEND_BASE}/uploads/${trimmed}`;
  }
  // bare filename
  return `${BACKEND_BASE}/uploads/resumes/${trimmed.replace(/^\/+/, "")}`;
};


