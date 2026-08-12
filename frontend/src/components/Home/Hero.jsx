import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { Search, Sparkles, ArrowRight, Briefcase, MapPin } from "lucide-react";

const CATEGORIES = [
  { label: "Engineering",  q: "Software Engineer" },
  { label: "Design",       q: "UI UX Designer" },
  { label: "Marketing",    q: "Marketing Manager" },
  { label: "Finance",      q: "Finance Analyst" },
  { label: "Sales",        q: "Sales Executive" },
  { label: "Remote",       q: "Remote" },
];

const WORDS = ["Dream Job", "Next Role", "Career Break", "Perfect Match", "Future"];

export default function Hero() {
  const navigate = useNavigate();
  const [search,   setSearch]   = useState("");
  const [location, setLocation] = useState("");
  const [wordIdx,  setWordIdx]  = useState(0);
  const [fading,   setFading]   = useState(false);

  const heroRef  = useRef(null);
  const badgeRef = useRef(null);
  const h1Ref    = useRef(null);
  const subRef   = useRef(null);
  const formRef  = useRef(null);
  const catsRef  = useRef(null);
  const trustRef = useRef(null);

  /* ── GSAP entrance ───────────────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (badgeRef.current) tl.fromTo(badgeRef.current, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 });
      if (h1Ref.current)    tl.fromTo(h1Ref.current,    { y: 36,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, "-=0.2");
      if (subRef.current)   tl.fromTo(subRef.current,   { y: 24,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, "-=0.35");
      if (formRef.current)  tl.fromTo(formRef.current,  { y: 24,  opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.6 }, "-=0.3");
      if (catsRef.current)  tl.fromTo(catsRef.current,  { y: 16,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, "-=0.2");
      if (trustRef.current) tl.fromTo(trustRef.current, { y: 12,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, "-=0.2");
    }, heroRef.current || undefined);
    return () => ctx.revert();
  }, []);

  /* ── Rotating word ───────────────────────────────────── */
  useEffect(() => {
    const id = setInterval(() => {
      setFading(true);
      setTimeout(() => { setWordIdx((i) => (i + 1) % WORDS.length); setFading(false); }, 320);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (search)   p.set("search",   search);
    if (location) p.set("location", location);
    navigate(`/jobs?${p.toString()}`);
  };

  return (
    <section ref={heroRef} className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#FFFFFF]">

      {/* Soft orange glow — very subtle on white */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#F59E0B]/6 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-[#F59E0B]/6 blur-3xl pointer-events-none" />

      {/* ── Content ──────────────────────────────────────── */}
      <div className="relative max-w-4xl mx-auto text-center w-full">

        {/* Badge */}
        <div ref={badgeRef} className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-[#EA580C] text-[13px] font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
            </span>
            <Sparkles size={12} className="text-[#EA580C]" />
            AI-Powered Job Discovery — 260+ new jobs today
          </div>
        </div>

        {/* Headline */}
        <h1
          ref={h1Ref}
          className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.08] tracking-tight mb-6"
        >
          <span className="text-[#0F172A]">Find Your </span>
          <span
            className="inline-block text-[#EA580C]"
            style={{ transition: "opacity 0.32s ease", opacity: fading ? 0 : 1 }}
          >
            {WORDS[wordIdx]}
          </span>
          <br className="hidden sm:block" />
          <span
            className="text-[#0F172A]"
            style={{ fontSize: "clamp(2rem, 5vw, 3.75rem)" }}
          >
            {" "}with the Power of{" "}
            <span className="text-[#EA580C]">AI</span>
          </span>
        </h1>

        {/* Subtitle */}
        <p ref={subRef} className="text-[#334155] text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
          Search from{" "}
          <span className="text-[#0F172A] font-semibold">500+ verified jobs</span>
          {" "}across top companies. Get AI match scores, ATS analysis, and one-click apply.
        </p>

        {/* Search form */}
        <form
          ref={formRef}
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-lg">
            {/* Job search */}
            <div className="flex items-center gap-3 flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-[#F59E0B] focus-within:border-[#F59E0B] transition-all">
              <Search size={16} className="text-[#64748B] shrink-0" />
              <input
                type="text"
                placeholder="Job title, skill or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-[#0F172A] text-[15px] outline-none placeholder-slate-400 min-w-0 font-medium"
              />
            </div>

            {/* Location */}
            <div className="flex items-center gap-3 flex-1 sm:max-w-[230px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-[#F59E0B] focus-within:border-[#F59E0B] transition-all">
              <MapPin size={16} className="text-[#64748B] shrink-0" />
              <input
                type="text"
                placeholder="City or state"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="flex-1 bg-transparent text-[#0F172A] text-[15px] outline-none placeholder-slate-400 min-w-0 font-medium"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-[15px] shrink-0 font-bold bg-[#F59E0B] hover:bg-[#EA580C] text-[#0F172A] hover:text-white shadow-md transition-all duration-200"
            >
              <Search size={15} strokeWidth={2.5} />
              Search
              <ArrowRight size={14} />
            </button>
          </div>
        </form>

        {/* Category pills */}
        <div ref={catsRef} className="flex flex-wrap justify-center gap-2 mb-10">
          <span className="text-[#64748B] text-[13px] font-medium self-center mr-1">Explore:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => navigate(`/jobs?search=${encodeURIComponent(cat.q)}`)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-[#F59E0B]/15 border border-slate-200 hover:border-[#F59E0B] text-[#334155] hover:text-[#EA580C] text-[13px] font-medium px-3.5 py-1.5 rounded-full transition-all duration-200 hover:scale-[1.04]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              {cat.label}
            </button>
          ))}
        </div>

        {/* Trust badges */}
        <div ref={trustRef} className="flex flex-wrap justify-center gap-6 text-[#64748B] text-[14px] font-medium">
          {[
            { icon: "🛡️", text: "Verified Companies" },
            { icon: "⚡", text: "Apply in 1 Click" },
            { icon: "🤖", text: "AI Match Score" },
            { icon: "🔒", text: "Secure & Private" },
          ].map((b) => (
            <span key={b.text} className="flex items-center gap-1.5">
              <span>{b.icon}</span>
              {b.text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
