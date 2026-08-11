import React, { useState, useEffect } from "react";

/**
 * CompanyLogo
 *
 * Resolution order:
 *  1. logoUrl prop (already provided by the API/DB)
 *  2. Clearbit Autocomplete (free, no key, CORS-enabled) via company name
 *  3. Initials-based generated avatar
 *
 * Props:
 *  companyName  string  — used for initials fallback & Clearbit lookup
 *  logoUrl      string  — preexisting logo URL from API (highest priority)
 *  domain       string  — optional explicit domain (e.g. "google.com")
 *  size         "xs"|"sm"|"md"|"lg"|"xl"  — controls dimensions
 *  className    string  — extra wrapper classes
 */

const SIZES = {
  xs:  { box: "w-8 h-8",   text: "text-[10px]", img: "w-6 h-6"   },
  sm:  { box: "w-10 h-10", text: "text-xs",     img: "w-8 h-8"   },
  md:  { box: "w-12 h-12", text: "text-sm",     img: "w-10 h-10" },
  lg:  { box: "w-16 h-16", text: "text-base",   img: "w-14 h-14" },
  xl:  { box: "w-20 h-20", text: "text-lg",     img: "w-16 h-16" },
};

// Tailwind bg colours cycled by name hash for consistent initials avatars
const AVATAR_COLORS = [
  "bg-brand-100 text-brand-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
];

function hashColor(name) {
  if (!name) return AVATAR_COLORS[0];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function getInitials(name) {
  if (!name) return "?";
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Derive a company domain from its name using simple heuristics.
 * Only used as a Clearbit lookup key, not shown to users.
 */
function guessDomain(name) {
  if (!name) return null;
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+(inc|llc|ltd|corp|co|pvt|technologies|solutions|software|systems|services|group|global|india)$/g, "")
    .trim()
    .replace(/\s+/g, "");
  return clean ? `${clean}.com` : null;
}

// In-memory cache so we don't re-request the same company logo repeatedly
const CLEARBIT_CACHE = new Map();

async function fetchClearbitLogo(query) {
  if (!query) return null;
  if (CLEARBIT_CACHE.has(query)) return CLEARBIT_CACHE.get(query);

  try {
    const res = await fetch(
      `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(query)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) { CLEARBIT_CACHE.set(query, null); return null; }
    const data = await res.json();
    const logo = data?.[0]?.logo ?? null;
    CLEARBIT_CACHE.set(query, logo);
    return logo;
  } catch {
    CLEARBIT_CACHE.set(query, null);
    return null;
  }
}

export default function CompanyLogo(props = {}) {
  const {
    companyName,
    logoUrl,
    domain = "",
    size = "md",
    className = "",
  } = props;
  const s = SIZES[size] ?? SIZES.md;
  const initials    = getInitials(companyName);
  const avatarColor = hashColor(companyName);

  // resolved: null = loading, "" = show initials, string = use as img src
  const [resolved, setResolved] = useState(logoUrl || null);
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    // Priority 1: logoUrl already provided
    if (logoUrl) { setResolved(logoUrl); setImgBroken(false); return; }

    // Priority 2: Clearbit lookup via company name or domain
    const query = domain ?? guessDomain(companyName) ?? companyName ?? "";
    if (!query) { setResolved(""); return; }

    let cancelled = false;
    fetchClearbitLogo(query).then((url) => {
      if (!cancelled) setResolved(url ?? "");
    });
    return () => { cancelled = true; };
  }, [logoUrl, companyName, domain]);

  const showInitials = !resolved || imgBroken;

  return (
    <div
      className={`${s.box} rounded-xl border border-surface-200 flex items-center justify-center shrink-0 overflow-hidden ${showInitials ? avatarColor : "bg-surface-50"} ${className}`}
      title={companyName || "Company"}
      aria-label={companyName || "Company logo"}
    >
      {showInitials ? (
        <span className={`font-display font-bold ${s.text} select-none`}>
          {initials}
        </span>
      ) : (
        <img
          src={resolved}
          alt={companyName || "Company"}
          className={`${s.img} object-contain`}
          onError={() => setImgBroken(true)}
          loading="lazy"
        />
      )}
    </div>
  );
}
