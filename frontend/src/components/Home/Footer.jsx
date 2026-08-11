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
    }, footerRef);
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
      className="relative overflow-hidden"
      style={{ background: "var(--bg-void)" }}
    >
      {/* Top gradient line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

      {/* Background orbs */}
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(79,70,229,0.06) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-0 left-0 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)" }}
      />

      <div className="relative max-w-6xl mx-auto px-4 pt-16 pb-8">

        {/* ── CTA band ─────────────────────────────────────── */}
        <div
          className="footer-col relative overflow-hidden rounded-2xl p-8 mb-14 flex flex-col sm:flex-row items-center justify-between gap-5"
          style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #06b6d4 100%)" }}
        >
          {/* Dot overlay */}
          <div className="absolute inset-0 dot-grid opacity-20 rounded-2xl" />
          <div className="relative">
            <p className="text-white font-display font-bold text-xl mb-1">
              Ready to find your dream job?
            </p>
            <p className="text-indigo-100 text-sm">
              Join 8M+ professionals already on the platform.
            </p>
          </div>
          <Link
            to="/jobs"
            className="relative inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shrink-0 backdrop-blur-sm"
          >
            Get Started Free
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* ── Main grid ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand column */}
          <div className="footer-col">
            <Link to="/" onClick={handleBrandClick} className="flex items-center gap-2.5 mb-5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg group-hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-shadow">
                <Briefcase size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="font-display font-bold text-lg text-white">
                AI <span className="text-indigo-400">Job Hunter</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed mb-5 text-[#5a5a80]">
              India's most intelligent job platform. AI-powered matching, ATS analysis, and career guidance all in one place.
            </p>

            {/* Contact */}
            <div className="space-y-2 mb-5 text-xs">
              <div className="flex items-center gap-2 text-[#5a5a80]">
                <Mail size={12} className="shrink-0 text-indigo-500" />
                hello@aijobhunter.in
              </div>
              <div className="flex items-center gap-2 text-[#5a5a80]">
                <MapPin size={12} className="shrink-0 text-indigo-500" />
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
                  className="w-8 h-8 rounded-lg border border-white/8 bg-white/4 hover:border-indigo-500/40 hover:bg-indigo-500/15 hover:text-indigo-300 flex items-center justify-center text-[#5a5a80] transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {LINK_COLS.map((col) => (
            <div key={col.heading} className="footer-col">
              <h4 className="text-white font-semibold text-xs mb-4 uppercase tracking-[0.12em]">
                {col.heading}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.path}>
                    <Link
                      to={l.path}
                      className="text-sm text-[#5a5a80] hover:text-indigo-300 hover:translate-x-1 inline-block transition-all duration-150"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ────────────────────────────────────── */}
        <div className="border-t border-white/6 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-[#5a5a80]">
            © {new Date().getFullYear()} AI Job Hunter. Made with ♥ in India.
          </p>
          <div className="flex gap-5 text-xs text-[#5a5a80]">
            <a href="#" className="hover:text-[#a0a0c8] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#a0a0c8] transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-[#a0a0c8] transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
