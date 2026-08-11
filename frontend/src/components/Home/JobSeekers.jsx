import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FileText, ArrowRight, Brain, Zap, Target, BarChart3, Compass, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: <Brain size={20} />,
    title: "AI Job Match Score",
    desc: "Get a personalised compatibility score for every job based on your skills and experience.",
    accent: "from-indigo-500 to-violet-600",
    glow: "rgba(79,70,229,0.25)",
  },
  {
    icon: <FileText size={20} />,
    title: "ATS Resume Analyzer",
    desc: "Instantly score your resume against any job description and get actionable improvement tips.",
    accent: "from-violet-500 to-purple-700",
    glow: "rgba(124,58,237,0.25)",
  },
  {
    icon: <Zap size={20} />,
    title: "One-Click Apply",
    desc: "Apply to your favourite jobs instantly. No repetitive forms, no wasted time.",
    accent: "from-amber-500 to-orange-600",
    glow: "rgba(245,158,11,0.25)",
  },
  {
    icon: <Target size={20} />,
    title: "Skill Gap Analysis",
    desc: "Discover what skills you're missing for your dream jobs and how to bridge the gap fast.",
    accent: "from-emerald-500 to-teal-600",
    glow: "rgba(16,185,129,0.25)",
  },
  {
    icon: <Compass size={20} />,
    title: "Career Path Insights",
    desc: "Get AI-driven career advice tailored to your background and professional goals.",
    accent: "from-sky-500 to-blue-600",
    glow: "rgba(14,165,233,0.25)",
  },
  {
    icon: <BarChart3 size={20} />,
    title: "Salary Intelligence",
    desc: "See real salary ranges upfront. Know your worth before every interview.",
    accent: "from-rose-500 to-pink-600",
    glow: "rgba(244,63,94,0.25)",
  },
];

export default function JobSeekers() {
  const sectionRef = useRef(null);
  const navigate   = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".seeker-header", { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
      });
      gsap.fromTo(".seeker-card", { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out",
        scrollTrigger: { trigger: ".seeker-grid", start: "top 85%" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 sm:py-32 relative overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(79,70,229,0.06) 0%, transparent 70%)" }} />

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="seeker-header text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-5">
            <Brain size={11} />
            For Job Seekers
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-white mb-5 leading-tight">
            AI that works for{" "}
            <span className="gradient-text">your career</span>
          </h2>
          <p className="text-[#a0a0c8] text-lg max-w-2xl mx-auto leading-relaxed">
            Every tool you need to find, apply, and land your perfect job — all in one AI-powered platform.
          </p>
        </div>

        {/* Feature grid */}
        <div className="seeker-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="seeker-card group relative overflow-hidden rounded-2xl border border-white/7 p-6 transition-all duration-350 hover:-translate-y-1.5"
              style={{ background: "var(--bg-card-2)" }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-2xl"
                style={{ background: `radial-gradient(ellipse at 20% 20%, ${f.glow} 0%, transparent 65%)` }}
              />
              {/* Top gradient line */}
              <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${f.accent} opacity-60 group-hover:opacity-100 transition-opacity`} />

              <div className="relative">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center mb-5 text-white shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                  {f.icon}
                </div>
                <h3 className="font-display font-bold text-white text-[15px] mb-2.5 group-hover:text-indigo-300 transition-colors">
                  {f.title}
                </h3>
                <p className="text-[#a0a0c8] text-sm leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-14">
          <button
            onClick={() => navigate("/jobs")}
            className="btn-neon inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-semibold"
          >
            <Sparkles size={15} />
            Start Your Job Search
            <ArrowRight size={15} />
          </button>
          <p className="text-[#5a5a80] text-xs mt-3">Free to sign up. No credit card required.</p>
        </div>
      </div>
    </section>
  );
}
