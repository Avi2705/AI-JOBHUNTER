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
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-sm"
          : "bg-white/90 backdrop-blur-md border-b border-slate-200"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo — strict 3-color system */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-[#F59E0B] flex items-center justify-center shadow-md group-hover:bg-[#EA580C] transition-colors duration-200">
                <Briefcase size={16} className="text-[#0F172A]" strokeWidth={2.5} />
              </div>
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-display font-bold text-[15px] tracking-tight text-[#0F172A]">
                AI <span className="text-[#EA580C]">Job Hunter</span>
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
                  `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[15px] font-medium transition-all duration-200 ${
                    isActive
                      ? "text-[#EA580C] bg-[#F59E0B]/15 font-bold"
                      : "text-[#334155] hover:text-[#EA580C] hover:bg-slate-100"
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
                  className="hidden sm:flex items-center px-4 py-2 text-[15px] font-semibold text-[#0F172A] hover:text-[#EA580C] hover:bg-slate-100 rounded-lg transition-all duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center gap-1.5 px-4 py-2 text-[15px] font-bold text-[#0F172A] rounded-xl bg-[#F59E0B] hover:bg-[#EA580C] hover:text-white shadow-sm transition-all duration-200"
                >
                  <Sparkles size={14} strokeWidth={2.5} />
                  Get Started
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setDropOpen((p) => !p)}
                  className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border transition-all duration-200 ${
                    dropOpen
                      ? "border-[#F59E0B] bg-[#F59E0B]/10 text-[#0F172A]"
                      : "border-slate-200 bg-white hover:border-[#F59E0B] hover:bg-slate-50 text-[#0F172A]"
                  }`}
                  aria-expanded={dropOpen}
                  aria-label="Profile menu"
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 rounded-lg overflow-hidden ring-1 ring-slate-200 flex-shrink-0 bg-[#F1F5F9] flex items-center justify-center">
                    {avatarSrc && !navImgErr ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        className="w-full h-full object-cover"
                        onError={() => setNavImgErr(true)}
                      />
                    ) : (
                      <span className="text-xs font-bold text-[#EA580C] select-none">{avatarInitial}</span>
                    )}
                  </div>
                  <span className="hidden lg:block text-sm font-semibold text-[#0F172A] max-w-[110px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`text-[#64748B] transition-transform duration-200 ${dropOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown */}
                {dropOpen && (
                  <div className="absolute right-0 top-full mt-2.5 w-58 rounded-2xl border border-slate-200 bg-white shadow-xl py-1.5 animate-scale-in z-50 overflow-hidden">
                    {/* Accent top line */}
                    <div className="h-0.5 w-full bg-[#F59E0B] mb-1" />

                    {/* User info */}
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-[12px] font-bold text-[#EA580C] uppercase tracking-widest mb-1 capitalize">
                        {userData?.role === "jobSeeker" ? "Job Seeker" : userData?.role}
                      </p>
                      <p className="text-[15px] font-semibold text-[#0F172A] truncate">{displayName}</p>
                      <p className="text-[14px] text-[#64748B] truncate mt-0.5">{userData?.email}</p>
                    </div>

                    <div className="py-1.5">
                      {dropItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-[15px] text-[#334155] hover:bg-[#F59E0B]/10 hover:text-[#EA580C] transition-colors"
                        >
                          <span className="text-[#64748B]">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#334155] hover:bg-slate-100 hover:text-[#EA580C] transition-colors"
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
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-[#0F172A] hover:text-[#EA580C] hover:bg-slate-100 transition-colors"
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
        <div className="md:hidden border-t border-slate-200 bg-white/98 backdrop-blur-xl animate-slide-down">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.path}
                to={l.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "text-[#F59E0B] bg-[#F59E0B]/10 font-semibold"
                      : "text-white/80 hover:bg-white/5 hover:text-[#F59E0B]"
                  }`
                }
              >
                <span className="opacity-70">{l.icon}</span>
                {l.label}
              </NavLink>
            ))}
          </div>

          {!status && (
            <div className="px-4 pb-4 flex gap-2 border-t border-white/10 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white border border-white/15 rounded-xl hover:bg-white/5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-[#0F172A] rounded-xl bg-[#F59E0B] hover:bg-[#D97706]"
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
