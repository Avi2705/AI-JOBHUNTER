import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { userService } from "../services/userService";
import { logout } from "../store/authSlice";
import logo from "./assets/media/JobHunter.png";

const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { status, userData } = useSelector((s) => s.auth);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen,   setDropOpen]   = useState(false);
  const dropRef = useRef(null);

  const avatar =
    userData?.userProfile?.profilePicture ||
    userData?.userProfile?.companyLogo ||
    DEFAULT_AVATAR;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    try { await userService.logout(); } catch {}
    dispatch(logout());
    setDropOpen(false);
    navigate("/");
  };

  const navLinks = [
    { title: "Home",      path: "/" },
    { title: "Find Jobs", path: "/jobs" },
    { title: "Companies", path: "/companies" },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full bg-white border-b border-base-300 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="JobHunter" className="h-9 w-9 rounded-lg" />
            <span className="font-bold text-lg text-primary hidden sm:block">
              JobHunter
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.path}
                to={l.path}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary bg-blue-50"
                      : "text-gray-600 hover:text-primary hover:bg-blue-50"
                  }`
                }
              >
                {l.title}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {!status ? (
              <>
       <Link to="/login" className="btn btn-sm bg-white-600 hover:bg-gray-700 hover:bg-white text-black border-0 font-medium">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-sm bg-blue-600 hover:bg-blue-700 text-white border-0 font-medium">
                  Sign Up
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setDropOpen((p) => !p)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-base-200 transition"
                  aria-label="Profile menu"
                >
                  <div className="avatar">
                    <div className="w-9 h-9 rounded-full ring ring-primary ring-offset-1">
                      <img src={avatar} alt="avatar" className="object-cover" />
                    </div>
                  </div>
                  <span className="hidden lg:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                    {userData?.userProfile?.name ||
                      userData?.userProfile?.companyName ||
                      "Account"}
                  </span>
                  <i className={`fa-solid fa-chevron-down text-xs text-gray-400 transition-transform ${dropOpen ? "rotate-180" : ""}`}></i>
                </button>

                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-base-200 py-1 z-50">
                    {/* Header */}
                    <div className="px-4 py-2 border-b border-base-200">
                      <p className="text-xs text-gray-400 capitalize">{userData?.role}</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {userData?.userProfile?.name || userData?.userProfile?.companyName || userData?.email}
                      </p>
                    </div>

                    {userData?.role === "admin" && (
                      <Link to="/admin" onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                        <i className="fa-solid fa-shield-halved w-4 text-primary"></i> Admin Dashboard
                      </Link>
                    )}
                    {userData?.role === "employer" && (
                      <>
                        <Link to="/dashboard/home" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                          <i className="fa-solid fa-chart-line w-4 text-primary"></i> Dashboard
                        </Link>
                        <Link to="/dashboard/post-job" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                          <i className="fa-solid fa-plus w-4 text-primary"></i> Post a Job
                        </Link>
                        <Link to="/company-onboarding" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                          <i className="fa-solid fa-building w-4 text-primary"></i> Company Profile
                        </Link>
                      </>
                    )}
                    {userData?.role === "jobSeeker" && (
                      <>
                        <Link to="/profile" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                          <i className="fa-solid fa-user w-4 text-primary"></i> My Profile
                        </Link>
                        <Link to="/saved-jobs" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-base-200">
                          <i className="fa-solid fa-bookmark w-4 text-primary"></i> Saved Jobs
                        </Link>
                      </>
                    )}

                    <div className="border-t border-base-200 mt-1">
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50">
                        <i className="fa-solid fa-right-from-bracket w-4"></i> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden btn btn-ghost btn-sm p-1"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle menu"
            >
              <i className={`fa-solid ${mobileOpen ? "fa-x" : "fa-bars"} text-lg`}></i>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-base-200 py-3 space-y-1">
            {navLinks.map((l) => (
              <NavLink key={l.path} to={l.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? "text-primary bg-blue-50" : "text-gray-600 hover:bg-base-200"
                  }`
                }
              >
                {l.title}
              </NavLink>
            ))}
            {!status && (
              <div className="flex gap-2 px-4 pt-2">
       <Link to="/login" onClick={() => setMobileOpen(false)}
                  className="flex-1 btn btn-sm bg-white-600 hover:bg-gray-700 hover:bg-white text-black border-0">Login</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)}
                  className="flex-1 btn btn-sm bg-blue-600 hover:bg-blue-700 text-white border-0">Sign Up</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
