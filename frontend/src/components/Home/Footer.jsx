import React from "react";
import { Link } from "react-router-dom";

const LINKS = {
  "For Job Seekers": [
    { label: "Browse Jobs",    path: "/jobs" },
    { label: "Full-time Jobs", path: "/jobs?type=Full-time" },
    { label: "Internships",    path: "/jobs?type=Internship" },
    { label: "Remote Jobs",    path: "/jobs?workMode=Remote" },
    { label: "Saved Jobs",     path: "/saved-jobs" },
    { label: "My Profile",     path: "/profile" },
  ],
  "For Recruiters": [
    { label: "Post a Job",     path: "/company-onboarding" },
    { label: "Dashboard",      path: "/dashboard/home" },
    { label: "Applications",   path: "/dashboard/applications" },
    { label: "Shortlisted",    path: "/dashboard/shortlisted" },
  ],
  "Company": [
    { label: "Browse Companies", path: "/companies" },
    { label: "Sign Up",          path: "/signup" },
    { label: "Login",            path: "/login" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-6xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <i className="fa-solid fa-briefcase text-white text-sm" />
              </div>
              <span className="font-bold text-white text-lg">JobHunter</span>
            </div>
            <p className="text-sm leading-relaxed mb-6">
              India's trusted job platform connecting talent with top companies across every city.
            </p>
            <div className="flex gap-4 text-xl">
              {[
                { icon: "fa-twitter",    href: "#" },
                { icon: "fa-linkedin",   href: "#" },
                { icon: "fa-instagram",  href: "#" },
              ].map((s) => (
                <a key={s.icon} href={s.href}
                  className="hover:text-primary transition"
                  target="_blank" rel="noopener noreferrer"
                >
                  <i className={`fa-brands ${s.icon}`} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">
                {heading}
              </h4>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.path}>
                    <Link to={l.path}
                      className="text-sm hover:text-white hover:underline transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs">© {new Date().getFullYear()} JobHunter. All rights reserved.</p>
          <div className="flex gap-5 text-xs">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Use</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
