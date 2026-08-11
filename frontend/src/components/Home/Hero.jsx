import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { Search, Sparkles, ArrowRight, Briefcase, MapPin } from "lucide-react";

const CATEGORIES = [
  { label: "Engineering",  q: "Software Engineer",  color: "from-indigo-500 to-violet-600" },
  { label: "Design",       q: "UI UX Designer",     color: "from-pink-500 to-rose-600" },
  { label: "Marketing",    q: "Marketing Manager",  color: "from-amber-500 to-orange-600" },
  { label: "Finance",      q: "Finance Analyst",    color: "from-emerald-500 to-teal-600" },
  { label: "Sales",        q: "Sales Executive",    color: "from-sky-500 to-blue-600" },
  { label: "Remote",       q: "Remote",             color: "from-violet-500 to-purple-600" },
];

const WORDS = ["Dream Job", "Next Role", "Career Break", "Perfect Match", "Future"];

export default function Hero() {
  const navigate = useNavigate();
  const [search,   setSearch]   = useState("");
  const [location, setLocation] = useState("");
  const [wordIdx,  setWordIdx]  = useState(0);
  const [fading,   setFading]   = useState(false);

  const heroRef  = useRef(null);
  const orb1Ref  = useRef(null);
  const orb2Ref  = useRef(null);
  const orb3Ref  = useRef(null);
  const badgeRef = useRef(null);
  const h1Ref    = useRef(null);
  const subRef   = useRef(null);
  const formRef  = useRef(null);
  const catsRef  = useRef(null);
  const trustRef = useRef(null);

  /* ── GSAP entrance ───────────────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        [orb1Ref.current, orb2Ref.current, orb3Ref.current],
        { scale: 0.4, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.6, ease: "power2.out", stagger: 0.25 }
      );
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(badgeRef.current, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 })
        .fromTo(h1Ref.current,    { y: 36,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, "-=0.2")
        .fromTo(subRef.current,   { y: 24,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, "-=0.35")
        .fromTo(formRef.current,  { y: 24,  opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.6 }, "-=0.3")
        .fromTo(catsRef.current,  { y: 16,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, "-=0.2")
        .fromTo(trustRef.current, { y: 12,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, "-=0.2");
    }, heroRef);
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
    <section
      ref={heroRef}
      className="relative overflow-hidden min-h-[92vh] flex items-center pt-24 pb-20 px-4"
      style={{ background: "var(--bg-void)" }}
    >
      {/* ── Ambient orbs ───────────────────────────────── */}
      <div
        ref={orb1Ref}
        className="absolute -top-48 -right-24 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(79,70,229,0.18) 0%, transparent 70%)" }}
      />
      <div
        ref={orb2Ref}
        className="absolute -bottom-48 -left-24 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)" }}
      />
      <div
        ref={orb3Ref}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(6,182,212,0.04) 0%, transparent 70%)" }}
      />

      {/* Dot grid */}
      <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />

      {/* Horizontal glow lines */}
      <div className="absolute top-[30%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent pointer-events-none" />
      <div className="absolute top-[70%] left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/15 to-transparent pointer-events-none" />

      {/* ── Content ──────────────────────────────────────── */}
      <div className="relative max-w-4xl mx-auto text-center w-full">

        {/* Badge */}
        <div ref={badgeRef} className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <Sparkles size={11} className="text-yellow-400" />
            AI-Powered Job Discovery — 260+ new jobs today
          </div>
        </div>

        {/* Headline */}
        <h1
          ref={h1Ref}
          className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.08] tracking-tight mb-6"
        >
          <span className="text-white">Find Your </span>
          <span
            className="inline-block gradient-text-gold"
            style={{ transition: "opacity 0.32s ease", opacity: fading ? 0 : 1 }}
          >
            {WORDS[wordIdx]}
          </span>
          <br className="hidden sm:block" />
          <span
            className="gradient-text"
            style={{ fontSize: "clamp(2rem, 5vw, 3.75rem)" }}
          >
            {" "}with the Power of AI
          </span>
        </h1>

        {/* Subtitle */}
        <p ref={subRef} className="text-[#a0a0c8] text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
          Search from{" "}
          <span className="text-white font-semibold">500+ verified jobs</span>
          {" "}across top companies. Get AI match scores, ATS analysis, and one-click apply.
        </p>

        {/* Search form */}
        <form
          ref={formRef}
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto mb-8"
        >
          <div
            className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl border border-white/8"
            style={{ background: "rgba(13,13,36,0.85)", backdropFilter: "blur(20px)" }}
          >
            {/* Job search */}
            <div className="flex items-center gap-3 flex-1 px-4 py-3 rounded-xl border border-white/6 bg-white/3 hover:border-indigo-500/30 focus-within:border-indigo-500/50 focus-within:bg-indigo-500/5 transition-all">
              <Search size={15} className="text-[#5a5a80] shrink-0" />
              <input
                type="text"
                placeholder="Job title, skill or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#5a5a80] min-w-0"
              />
            </div>

            {/* Location */}
            <div className="flex items-center gap-3 flex-1 sm:max-w-[230px] px-4 py-3 rounded-xl border border-white/6 bg-white/3 hover:border-indigo-500/30 focus-within:border-indigo-500/50 focus-within:bg-indigo-500/5 transition-all">
              <MapPin size={15} className="text-[#5a5a80] shrink-0" />
              <input
                type="text"
                placeholder="City or state"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#5a5a80] min-w-0"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-neon flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm shrink-0"
            >
              <Search size={14} strokeWidth={2.5} />
              Search
              <ArrowRight size={13} />
            </button>
          </div>
        </form>

        {/* Category pills */}
        <div ref={catsRef} className="flex flex-wrap justify-center gap-2 mb-10">
          <span className="text-[#5a5a80] text-xs self-center mr-1">Explore:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => navigate(`/jobs?search=${encodeURIComponent(cat.q)}`)}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/8 hover:border-indigo-500/30 text-[#a0a0c8] hover:text-indigo-300 text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-200 hover:scale-[1.04]"
            >
              <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${cat.color}`} />
              {cat.label}
            </button>
          ))}
        </div>

        {/* Trust badges */}
        <div ref={trustRef} className="flex flex-wrap justify-center gap-6 text-[#5a5a80] text-xs font-medium">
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

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: "linear-gradient(to top, var(--bg-base), transparent)" }}
      />
    </section>
  );
}
