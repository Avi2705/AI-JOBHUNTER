import React, { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, ArrowRight, Mail, MapPin } from "lucide-react";
import { Twitter, Linkedin, Instagram, Github } from "../ui/Icons";

gsap.registerPlugin(ScrollTrigger);

const LINK_COLS = [
  {
    heading: "For Job Seekers",
    links: [
      { label: "Browse All Jobs",    path: "/jobs" },
      { label: "Remote Jobs",        path: "/jobs?workMode=Remote" },
      { label: "Internships",        path: "/jobs?type=Internship" },
      { label: "Saved Jobs",         path: "/saved-jobs" },
      { label: "My Profile",         path: "/profile" },
    ],
  },
  {
    heading: "For Recruiters",
    links: [
      { label: "Post a Job",         path: "/signup" },
      { label: "Employer Dashboard", path: "/dashboard/home" },
      { label: "Applications",       path: "/dashboard/applications" },
      { label: "Company Profile",    path: "/company-onboarding" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "Companies",          path: "/companies" },
      { label: "Sign Up",            path: "/signup" },
      { label: "Login",              path: "/login" },
    ],
  },
];

const SOCIALS = [
  { icon: <Twitter size={15} />,   href: "#", label: "Twitter"   },
  { icon: <Linkedin size={15} />,  href: "#", label: "LinkedIn"  },
  { icon: <Instagram size={15} />, href: "#", label: "Instagram" },
  { icon: <Github size={15} />,    href: "#", label: "GitHub"    },
];

export default function Footer() {
  const footerRef = useRef(null);
  const location  = useLocation();
  const navigate  = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".footer-col", { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out",
        scrollTrigger: { trigger: footerRef.current, start: "top 90%" },
      });
    }, footerRef.current || undefined);
    return () => ctx.revert();
  }, []);

  const handleBrandClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 100);
    }
  };

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden bg-[#0F172A] text-white"
    >
      {/* Top orange accent line */}
      <div className="h-0.5 w-full bg-[#F59E0B]" />

      <div className="relative max-w-6xl mx-auto px-4 pt-16 pb-8">

        {/* ── CTA band ─────────────────────────────────────── */}
        <div className="footer-col relative overflow-hidden rounded-2xl p-8 mb-14 flex flex-col sm:flex-row items-center justify-between gap-5 bg-[#1E293B] border border-white/10 shadow-lg">
          <div className="relative">
            <p className="text-white font-display font-bold text-[20px] mb-1">
              Ready to find your dream job?
            </p>
            <p className="text-white/70 text-[15px]">
              Join 8M+ professionals already on the platform.
            </p>
          </div>
          <Link
            to="/jobs"
            className="relative inline-flex items-center gap-2 bg-[#F59E0B] hover:bg-[#EA580C] text-[#0F172A] hover:text-white font-bold text-[15px] px-6 py-3 rounded-xl transition-all shrink-0 shadow-md"
          >
            Get Started Free
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* ── Main grid ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand column */}
          <div className="footer-col">
            <Link to="/" onClick={handleBrandClick} className="flex items-center gap-2.5 mb-5 group">
              <div className="w-9 h-9 rounded-xl bg-[#F59E0B] flex items-center justify-center shadow-md group-hover:bg-[#EA580C] transition-colors">
                <Briefcase size={16} className="text-[#0F172A]" strokeWidth={2.5} />
              </div>
              <span className="font-display font-bold text-[18px] text-white">
                AI <span className="text-[#F59E0B]">Job Hunter</span>
              </span>
            </Link>

            <p className="text-[15px] leading-relaxed mb-5 text-white/70">
              India's most intelligent job platform. AI-powered matching, ATS analysis, and career guidance all in one place.
            </p>

            {/* Contact */}
            <div className="space-y-2 mb-5 text-[14px]">
              <div className="flex items-center gap-2 text-white/70">
                <Mail size={13} className="shrink-0 text-[#F59E0B]" />
                hello@aijobhunter.in
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <MapPin size={13} className="shrink-0 text-[#F59E0B]" />
                Bengaluru, India
              </div>
            </div>

            {/* Socials */}
            <div className="flex gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg border border-white/10 bg-white/5 hover:border-[#F59E0B] hover:bg-[#F59E0B]/15 hover:text-[#F59E0B] flex items-center justify-center text-white/70 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {LINK_COLS.map((col) => (
            <div key={col.heading} className="footer-col">
              <h4 className="text-white font-bold text-[13px] mb-4 uppercase tracking-[0.12em]">
                {col.heading}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.path}>
                    <Link
                      to={l.path}
                      className="text-[15px] text-white/60 hover:text-[#F59E0B] hover:translate-x-1 inline-block transition-all duration-150"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="footer-col pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-white/40">
          <p>© {new Date().getFullYear()} AI Job Hunter. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-white/70 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-white/70 cursor-pointer transition-colors">Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
