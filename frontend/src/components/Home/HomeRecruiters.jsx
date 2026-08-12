import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Users, Rocket, LayoutDashboard, CheckCircle2, ArrowRight, Wand2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: <Users size={18} className="text-white" />,
    title: "8M+ Verified Candidates",
    desc: "Access millions of startup-ready candidates with verified profiles and AI-scored resumes.",
  },
  {
    icon: <Rocket size={18} className="text-white" />,
    title: "Go Live in 10 Minutes",
    desc: "Post jobs, set up company branding and receive applications — completely free.",
  },
  {
    icon: <LayoutDashboard size={18} className="text-white" />,
    title: "Built-in ATS Dashboard",
    desc: "Track applicants, shortlist candidates, and manage your hiring pipeline in one place.",
  },
  {
    icon: <Wand2 size={18} className="text-white" />,
    title: "AI Resume Ranking",
    desc: "Let AI automatically rank applicants by role fit so you focus on the best candidates.",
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
    }, sectionRef.current || undefined);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-32 relative overflow-hidden bg-[#F8FAFC]"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-20 items-center">

          {/* ── Left: copy ─────────────────────────────────── */}
          <div className="recruiter-left lg:w-5/12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#EA580C] text-[12px] font-bold uppercase tracking-widest mb-6">
              <Rocket size={11} />
              For Recruiters
            </div>

            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0F172A] leading-tight mb-5">
              Hire smarter with{" "}
              <span className="text-[#EA580C]">AI-powered</span> recruiting
            </h2>

            <p className="text-[#475569] text-[16px] leading-relaxed mb-7">
              Post jobs in minutes and let our AI do the heavy lifting — ranking candidates,
              generating job descriptions, and surfacing the best fits automatically.
            </p>

            {/* Perks */}
            <ul className="space-y-2.5 mb-9">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] text-[#334155]">
                  <CheckCircle2 size={16} className="text-[#22C55E] shrink-0" />
                  {p}
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(userData?._id ? "/dashboard/home" : "/login")}
                className="btn-neon inline-flex items-center gap-2 px-6 py-3 rounded-xl"
              >
                Post a Job — Free
                <ArrowRight size={15} />
              </button>
              <button
                onClick={() => navigate(userData?._id ? "/dashboard/home" : "/login")}
                className="btn-ghost-neon inline-flex items-center gap-2 px-6 py-3 rounded-xl"
              >
                <LayoutDashboard size={15} />
                View Dashboard
              </button>
            </div>
          </div>

          {/* ── Right: feature grid ─────────────────────────── */}
          <div className="lg:w-7/12">
            <div className="recruiter-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className="recruiter-card group relative overflow-hidden rounded-2xl border border-slate-200 p-5 transition-all duration-300 hover:-translate-y-1.5 bg-white shadow-sm hover:shadow-md hover:border-[#F59E0B]"
                >
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#F59E0B] opacity-50 group-hover:opacity-100 transition-opacity" />
                  <div className="w-10 h-10 rounded-xl bg-[#F59E0B] flex items-center justify-center mb-4 shadow-md group-hover:scale-105 transition-transform">
                    {f.icon}
                  </div>
                  <h3 className="font-display font-bold text-[#0F172A] text-[16px] mb-1.5 group-hover:text-[#EA580C] transition-colors">
                    {f.title}
                  </h3>
                  <p className="text-[#475569] text-[14px] leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Social proof strip */}
            <div className="mt-5 rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-[#F59E0B]/30 bg-[#F59E0B]/5">
              <div>
                <p className="text-[16px] font-bold text-[#0F172A]">
                  Join <span className="text-[#EA580C]">500+ companies</span> already hiring
                </p>
                <p className="text-[14px] text-[#64748B] mt-0.5">From early-stage startups to Series D companies</p>
              </div>
              <div className="flex -space-x-2 shrink-0">
                {["bg-[#F59E0B]", "bg-[#EA580C]", "bg-[#0F172A]", "bg-[#334155]", "bg-[#64748B]"].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${c} ring-2 ring-white flex items-center justify-center`}>
                    <span className="text-white text-[11px] font-bold">{String.fromCharCode(65 + i)}</span>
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
