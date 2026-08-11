import React from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   Safe icon library — inline SVG components.

   ONLY import icons from here for any icon NOT confirmed to exist in the
   installed lucide-react version.

   Confirmed safe in lucide-react (from Navbar which works):
     Briefcase, Search, Bookmark, Building2, LayoutDashboard, PlusCircle,
     Users, ShieldCheck, LogOut, ChevronDown, Menu, X, Sparkles, User,
     Bell, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, FileText,
     Upload, Eye
───────────────────────────────────────────────────────────────────────────── */

// ── Base helper ───────────────────────────────────────────────────────────────
function I({ size = 16, className = "", strokeWidth = 2, children }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function Briefcase({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></I>;
}
export function MapPin({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></I>;
}
export function Clock({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></I>;
}
export function DollarSign({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></I>;
}
export function ArrowRight({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></I>;
}
export function ArrowLeft({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></I>;
}
export function Share2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></I>;
}
export function ExternalLink({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></I>;
}
export function BookmarkCheck({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/><polyline points="9 11 12 14 22 4"/></I>;
}
export function Bookmark({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/><polyline points="9 11 12 14 22 4"/></I>;
}

export function CheckCircle2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></I>;
}
export function AlertCircle({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></I>;
}
export function AlertTriangle({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></I>;
}
export function TrendingUp({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></I>;
}
export function Upload({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></I>;
}
export function FileText({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></I>;
}
export function Eye({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></I>;
}
export function EyeOff({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></I>;
}
export function Lock({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></I>;
}
export function Mail({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></I>;
}
export function RefreshCw({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></I>;
}
export function Trash2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></I>;
}
export function Layers({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></I>;
}
export function GraduationCap({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></I>;
}
export function Globe({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></I>;
}
export function Linkedin({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></I>;
}
export function Twitter({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></I>;
}
export function Instagram({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></I>;
}
export function Code({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></I>;
}
export function Code2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></I>;
}
export function Rocket({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></I>;
}
export function Wand2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m15 4-1 1"/><path d="m18 7 1-1"/><path d="m4 15 1-1"/><path d="m7 18 1 1"/><path d="m21 11-8 8-11-11 8-8z"/></I>;
}
export function UserCheck({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></I>;
}
export function Brain({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></I>;
}
export function Zap({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></I>;
}
export function Target({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></I>;
}
export function BarChart3({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></I>;
}
export function Compass({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></I>;
}
export function Palette({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></I>;
}
export function Handshake({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81"/></I>;
}
export function Wifi({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></I>;
}
export function SlidersHorizontal({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><circle cx="12" cy="4" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="20" r="2"/></I>;
}
export function ListTodo({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><path d="M11 12H3"/><path d="M16 6H3"/><path d="M16 18H3"/><circle cx="19" cy="6" r="3"/><circle cx="19" cy="12" r="3"/><circle cx="19" cy="18" r="3"/></I>;
}
export function Gift({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9 3 12 8 12 8s-3 0-4.5 0z"/><path d="M16.5 8a2.5 2.5 0 0 0 0-5C15 3 12 8 12 8s3 0 4.5 0z"/></I>;
}
export function User2({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></I>;
}
export function Search({ size = 16, className = "", strokeWidth = 2 }) {
  return <I size={size} className={className} strokeWidth={strokeWidth}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></I>;
}

// GitHub uses fill, not stroke
export function Github({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}
