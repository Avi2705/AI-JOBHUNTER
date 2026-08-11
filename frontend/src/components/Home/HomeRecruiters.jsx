import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, Rocket, LayoutDashboard, CheckCircle2, ArrowRight, Wand2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: <Users size={18} />,
    title: "8M+ Verified Candidates",
    desc: "Access millions of startup-ready candidates with verified profiles and AI-scored resumes.",
    accent: "from-sky-500 to-blue-600",
  },
  {
    icon: <Rocket size={18} />,
    title: "Go Live in 10 Minutes",
    desc: "Post jobs, set up company branding and receive applications — completely free.",
    accent: "from-amber-500 to-orange-600",
  },
  {
    icon: <LayoutDashboard size={18} />,
    title: "Built-in ATS Dashboard",
    desc: "Track applicants, shortlist candidates, and manage your hiring pipeline in one place.",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    icon: <Wand2 size={18} />,
    title: "AI Resume Ranking",
    desc: "Let AI automatically rank applicants by role fit so you focus on the best candidates.",
    accent: "from-violet-500 to-purple-700",
  },
];

const PERKS = [
  "Unlimited job postings",
  "AI-generated job descriptions",
  "Applicant tracking dashboard",
  "One-click shortlisting",
  "Free forever plan",
];

export default function HomeRecruiters() {
  const { userData } = useSelector((s) => s.auth);
  const navigate  = useNavigate();
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".recruiter-left", { x: -40, opacity: 0 }, {
        x: 0, opacity: 1, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
      });
      gsap.fromTo(".recruiter-card", { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.55, stagger: 0.1, ease: "power3.out",
        scrollTrigger: { trigger: ".recruiter-grid", start: "top 80%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-32 relative overflow-hidden"
      style={{ background: "var(--bg-card)" }}
    >
      {/* Subtle dividers */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-20 items-center">

          {/* ── Left: copy ─────────────────────────────────── */}
          <div className="recruiter-left lg:w-5/12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-widest mb-6">
              <Rocket size={11} />
              For Recruiters
            </div>

            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white leading-tight mb-5">
              Hire smarter with{" "}
              <span className="gradient-text">AI-powered</span> recruiting
            </h2>

            <p className="text-[#a0a0c8] text-base leading-relaxed mb-7">
              Post jobs in minutes and let our AI do the heavy lifting — ranking candidates,
              generating job descriptions, and surfacing the best fits automatically.
            </p>

            {/* Perks */}
            <ul className="space-y-2.5 mb-9">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-[#a0a0c8]">
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                  {p}
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(userData?._id ? "/dashboard/home" : "/login")}
                className="btn-neon inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm"
              >
                Post a Job — Free
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate(userData?._id ? "/dashboard/home" : "/login")}
                className="btn-ghost-neon inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm"
              >
                <LayoutDashboard size={14} />
                View Dashboard
              </button>
            </div>
          </div>

          {/* ── Right: feature grid ─────────────────────────── */}
          <div className="lg:w-7/12">
            <div className="recruiter-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="recruiter-card group relative overflow-hidden rounded-2xl border border-white/7 p-5 transition-all duration-300 hover:-translate-y-1.5"
                  style={{ background: "var(--bg-card-2)" }}
                >
                  <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${f.accent} opacity-50 group-hover:opacity-100 transition-opacity`} />
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center mb-4 text-white shadow-md group-hover:scale-105 transition-transform`}>
                    {f.icon}
                  </div>
                  <h3 className="font-display font-bold text-white text-sm mb-1.5 group-hover:text-indigo-300 transition-colors">
                    {f.title}
                  </h3>
                  <p className="text-[#a0a0c8] text-xs leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Social proof strip */}
            <div
              className="mt-5 rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-indigo-500/20"
              style={{ background: "linear-gradient(135deg, rgba(79,70,229,0.08), rgba(124,58,237,0.08))" }}
            >
              <div>
                <p className="text-sm font-bold text-white">
                  Join <span className="gradient-text">500+ companies</span> already hiring
                </p>
                <p className="text-xs text-[#a0a0c8] mt-0.5">From early-stage startups to Series D companies</p>
              </div>
              <div className="flex -space-x-2 shrink-0">
                {["from-indigo-500 to-violet-600", "from-violet-500 to-purple-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600", "from-rose-500 to-pink-600"].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full bg-gradient-to-br ${c} ring-2 ring-[#111128] flex items-center justify-center`}>
                    <span className="text-white text-[10px] font-bold">{String.fromCharCode(65 + i)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
