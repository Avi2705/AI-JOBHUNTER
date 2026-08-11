import React, { useEffect, useRef, useState, useContext } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Briefcase, Search, Bookmark, Building2, LayoutDashboard,
  PlusCircle, Users, ShieldCheck, LogOut, ChevronDown,
  Menu, X, Sparkles, User, Bell, Sun, Moon,
} from "lucide-react";
import { userService } from "../services/userService";
import { logout } from "../store/authSlice";
import { ThemeContext } from "./ui/ThemeProvider";

const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

import { getProfilePictureUrl } from "../utils/imageUtils";

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const { status, userData } = useSelector((s) => s.auth);
  const { theme, toggleTheme } = useContext(ThemeContext);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen,   setDropOpen]   = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const dropRef   = useRef(null);
  const mobileRef = useRef(null);

  const [navImgErr, setNavImgErr] = useState(false);
  const rawAvatar =
    userData?.userProfile?.profilePicture ||
    userData?.userProfile?.companyLogo ||
    null;

  const avatarSrc = rawAvatar ? getProfilePictureUrl(rawAvatar) : null;

  useEffect(() => {
    setNavImgErr(false);
  }, [rawAvatar]);

  const avatarInitial = (
    userData?.userProfile?.name ||
    userData?.userProfile?.companyName ||
    userData?.email || "U"
  ).charAt(0).toUpperCase();

  const displayName =
    userData?.userProfile?.name ||
    userData?.userProfile?.companyName ||
    "Account";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current   && !dropRef.current.contains(e.target))   setDropOpen(false);
      if (mobileRef.current && !mobileRef.current.contains(e.target)) setMobileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { setMobileOpen(false); setDropOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    try { await userService.logout(); } catch {}
    dispatch(logout());
    navigate("/");
  };

  const publicLinks   = [
    { label: "Find Jobs",  path: "/jobs",      icon: <Search size={14} /> },
    { label: "Companies",  path: "/companies", icon: <Building2 size={14} /> },
  ];
  const seekerLinks   = [
    { label: "Find Jobs",  path: "/jobs",       icon: <Search size={14} /> },
    { label: "Saved Jobs", path: "/saved-jobs", icon: <Bookmark size={14} /> },
    { label: "Companies",  path: "/companies",  icon: <Building2 size={14} /> },
  ];
  const employerLinks = [
    { label: "Dashboard",  path: "/dashboard/home",         icon: <LayoutDashboard size={14} /> },
    { label: "Post Job",   path: "/dashboard/post-job",     icon: <PlusCircle size={14} /> },
    { label: "Candidates", path: "/dashboard/applications", icon: <Users size={14} /> },
  ];
  const adminLinks    = [
    { label: "Admin Panel", path: "/admin", icon: <ShieldCheck size={14} /> },
  ];

  const navLinks = !status
    ? publicLinks
    : userData?.role === "employer"
    ? employerLinks
    : userData?.role === "admin"
    ? adminLinks
    : seekerLinks;

  const seekerDropItems  = [
    { label: "My Profile",   path: "/profile",    icon: <User size={13} /> },
    { label: "Saved Jobs",   path: "/saved-jobs", icon: <Bookmark size={13} /> },
  ];
  const employerDropItems = [
    { label: "Dashboard",       path: "/dashboard/home",         icon: <LayoutDashboard size={13} /> },
    { label: "Post a Job",      path: "/dashboard/post-job",     icon: <PlusCircle size={13} /> },
    { label: "Applications",    path: "/dashboard/applications",  icon: <Users size={13} /> },
    { label: "Company Profile", path: "/company-onboarding",     icon: <Building2 size={13} /> },
  ];
  const adminDropItems = [
    { label: "Admin Dashboard", path: "/admin", icon: <ShieldCheck size={13} /> },
  ];

  const dropItems =
    userData?.role === "employer" ? employerDropItems :
    userData?.role === "admin"    ? adminDropItems    :
    seekerDropItems;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#080818]/90 backdrop-blur-xl border-b border-white/8 shadow-[0_4px_30px_rgba(0,0,0,0.4)]"
          : "bg-[#080818]/70 backdrop-blur-md border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo — always identical regardless of theme */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg group-hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-shadow duration-300">
                <Briefcase size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute -inset-0.5 rounded-xl bg-indigo-500/20 blur-sm opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-display font-bold text-[15px] tracking-tight text-white">
                AI <span className="gradient-text">Job Hunter</span>
              </span>
            </div>
          </Link>

          {/* ── Desktop nav links ─────────────────────────── */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.path}
                to={l.path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "text-indigo-300 bg-indigo-500/15 font-semibold"
                      : "text-[#a0a0c8] hover:text-indigo-300 hover:bg-indigo-500/10"
                  }`
                }
              >
                <span className="opacity-70">{l.icon}</span>
                {l.label}
              </NavLink>
            ))}
          </div>

          {/* ── Right side ──────────────────────────────────── */}
          <div className="flex items-center gap-2">

            {!status ? (
              <>
                <Link
                  to="/login"
                  className="hidden sm:flex items-center px-4 py-2 text-sm font-semibold text-[#a0a0c8] hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-all duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-xl btn-neon"
                >
                  <Sparkles size={13} strokeWidth={2.5} />
                  Get Started
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setDropOpen((p) => !p)}
                  className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border transition-all duration-200 ${
                    dropOpen
                      ? "border-indigo-500/40 bg-indigo-500/10"
                      : "border-white/8 hover:border-indigo-500/30 hover:bg-white/5"
                  }`}
                  aria-expanded={dropOpen}
                  aria-label="Profile menu"
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 rounded-lg overflow-hidden ring-1 ring-indigo-500/30 flex-shrink-0 bg-indigo-900/60 flex items-center justify-center">
                    {avatarSrc && !navImgErr ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        className="w-full h-full object-cover"
                        onError={() => setNavImgErr(true)}
                      />
                    ) : (
                      <span className="text-xs font-bold text-indigo-300 select-none">{avatarInitial}</span>
                    )}
                  </div>
                  <span className="hidden lg:block text-sm font-semibold text-[#e0e7ff] max-w-[110px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`text-[#5a5a80] transition-transform duration-200 ${dropOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown */}
                {dropOpen && (
                  <div className="absolute right-0 top-full mt-2.5 w-58 rounded-2xl border border-white/10 bg-[#0d0d24] shadow-[0_8px_40px_rgba(0,0,0,0.6),0_0_20px_rgba(79,70,229,0.1)] py-1.5 animate-scale-in z-50 overflow-hidden">
                    {/* Accent top line */}
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent mb-1" />

                    {/* User info */}
                    <div className="px-4 py-3 border-b border-white/8">
                      <p className="text-[10px] font-bold text-indigo-400/70 uppercase tracking-widest mb-1 capitalize">
                        {userData?.role === "jobSeeker" ? "Job Seeker" : userData?.role}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">{displayName}</p>
                      <p className="text-xs text-[#5a5a80] truncate mt-0.5">{userData?.email}</p>
                    </div>

                    <div className="py-1.5">
                      {dropItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#a0a0c8] hover:bg-indigo-500/10 hover:text-indigo-300 transition-colors"
                        >
                          <span className="text-[#5a5a80]">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-white/8 pt-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut size={13} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-[#a0a0c8] hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
              onClick={() => setMobileOpen((p) => !p)}
              ref={mobileRef}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile menu ─────────────────────────────────────── */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/8 bg-[#0d0d24]/95 backdrop-blur-xl animate-slide-down">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.path}
                to={l.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "text-indigo-300 bg-indigo-500/15 font-semibold"
                      : "text-[#a0a0c8] hover:bg-indigo-500/10 hover:text-indigo-300"
                  }`
                }
              >
                <span className="opacity-70">{l.icon}</span>
                {l.label}
              </NavLink>
            ))}
          </div>

          {!status && (
            <div className="px-4 pb-4 flex gap-2 border-t border-white/8 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-[#a0a0c8] border border-white/10 rounded-xl hover:bg-white/5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white rounded-xl btn-neon"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
