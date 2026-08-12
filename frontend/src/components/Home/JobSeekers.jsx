import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FileText, ArrowRight, Brain, Zap, Target, BarChart3, Compass, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: <Brain size={20} className="text-[#0F172A]" />,
    title: "AI Job Match Score",
    desc: "Get a personalised compatibility score for every job based on your skills and experience.",
  },
  {
    icon: <FileText size={20} className="text-[#0F172A]" />,
    title: "ATS Resume Analyzer",
    desc: "Instantly score your resume against any job description and get actionable improvement tips.",
  },
  {
    icon: <Zap size={20} className="text-[#0F172A]" />,
    title: "One-Click Apply",
    desc: "Apply to your favourite jobs instantly. No repetitive forms, no wasted time.",
  },
  {
    icon: <Target size={20} className="text-[#0F172A]" />,
    title: "Skill Gap Analysis",
    desc: "Discover what skills you're missing for your dream jobs and how to bridge the gap fast.",
  },
  {
    icon: <Compass size={20} className="text-[#0F172A]" />,
    title: "Career Path Insights",
    desc: "Get AI-driven career advice tailored to your background and professional goals.",
  },
  {
    icon: <BarChart3 size={20} className="text-[#0F172A]" />,
    title: "Salary Intelligence",
    desc: "See real salary ranges upfront. Know your worth before every interview.",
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
    }, sectionRef.current || undefined);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 sm:py-32 relative overflow-hidden bg-[#FFFFFF]">
      {/* Very subtle background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(245,158,11,0.05) 0%, transparent 70%)" }} />

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="seeker-header text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#EA580C] text-[12px] font-bold uppercase tracking-widest mb-5">
            <Brain size={11} />
            For Job Seekers
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-[#0F172A] mb-5 leading-tight">
            AI that works for{" "}
            <span className="text-[#EA580C]">your career</span>
          </h2>
          <p className="text-[#334155] text-lg max-w-2xl mx-auto leading-relaxed">
            Every tool you need to find, apply, and land your perfect job — all in one AI-powered platform.
          </p>
        </div>

        {/* Feature grid */}
        <div className="seeker-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="seeker-card group relative overflow-hidden rounded-2xl border border-slate-200 p-6 transition-all duration-300 hover:-translate-y-1.5 bg-white shadow-sm hover:shadow-md hover:border-[#F59E0B]"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#F59E0B] opacity-60 group-hover:opacity-100 transition-opacity" />

              <div className="relative">
                <div className="w-11 h-11 rounded-xl bg-[#F59E0B] flex items-center justify-center mb-5 text-[#0F172A] shadow-md group-hover:scale-105 transition-transform duration-300">
                  {f.icon}
                </div>
                <h3 className="font-display font-bold text-[#0F172A] text-[17px] mb-2.5 group-hover:text-[#EA580C] transition-colors">
                  {f.title}
                </h3>
                <p className="text-[#475569] text-[15px] leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-14">
          <button
            onClick={() => navigate("/jobs")}
            className="btn-neon inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-bold shadow-md"
          >
            <Sparkles size={15} />
            Start Your Job Search
            <ArrowRight size={15} />
          </button>
          <p className="text-[#64748B] text-[14px] mt-3">Free to sign up. No credit card required.</p>
        </div>
      </div>
    </section>
  );
}
