import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Building2, Users, TrendingUp } from "lucide-react";
import { apiCall } from "../../services/apiBase";

gsap.registerPlugin(ScrollTrigger);

function fmt(n) {
  if (!n || n < 10) return String(n ?? 0);
  if (n < 100)    return `${Math.floor(n / 10) * 10}+`;
  if (n < 1000)   return `${Math.floor(n / 100) * 100}+`;
  if (n < 10000)  return `${(n / 1000).toFixed(0)}K+`;
  return `${Math.floor(n / 1000)}K+`;
}

function AnimatedCounter({ target, duration = 2 }) {
  const [count, setCount] = useState("0");
  const ref = useRef(null);
  const animated = useRef(false);

  useEffect(() => {
    if (animated.current) return;
    animated.current = true;
    const el = ref.current;
    if (!el || target === "0") return;
    const numericPart = parseFloat(target.replace(/[K+]/g, "")) * (target.includes("K") ? 1000 : 1);
    const suffix = target.replace(/[\d.]/g, "");
    const animate = () => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: numericPart,
        duration,
        ease: "power2.out",
        onUpdate: () => {
          const v = Math.round(obj.val);
          setCount(v >= 1000 ? `${Math.round(v / 1000)}K${suffix}` : `${v}${suffix}`);
        },
        onComplete: () => setCount(target),
      });
    };
    const trigger = ScrollTrigger.create({
      trigger: el, start: "top 95%", once: true, onEnter: animate,
    });
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) { trigger.kill(); animate(); }
    return () => trigger.kill();
  }, [target]);

  return <span ref={ref}>{count}</span>;
}

const CARD_DEFS = [
  { key: "jobs",         label: "Active Jobs",        icon: <Briefcase size={20} className="text-[#0F172A]" />, link: "/jobs" },
  { key: "companies",   label: "Companies Hiring",    icon: <Building2 size={20} className="text-[#0F172A]" />, link: "/companies" },
  { key: "seekers",     label: "Job Seekers",         icon: <Users size={20} className="text-[#0F172A]" />,     link: null },
  { key: "applications",label: "Applications",        icon: <TrendingUp size={20} className="text-[#0F172A]" />,link: null },
];

export default function HomeStats() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    apiCall("get", "/stats")
      .then((res) => { setStats(res?.data ?? null); setError(false); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stat-card",
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.65, stagger: 0.12, ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        }
      );
    }, sectionRef.current || undefined);
    return () => ctx.revert();
  }, []);

  const getValue = (key) => {
    if (!stats) return null;
    switch (key) {
      case "jobs":         return stats.totalAllJobs ?? stats.totalJobs ?? 0;
      case "companies":    return stats.totalCompanies ?? stats.totalEmployers ?? 0;
      case "seekers":      return stats.totalJobSeekers ?? 0;
      case "applications": return stats.totalApplications ?? 0;
      default:             return 0;
    }
  };

  return (
    <section ref={sectionRef} className="py-20 relative overflow-hidden bg-[#F8FAFC]">
      {/* Subtle divider line top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#EA580C] text-[12px] font-bold uppercase tracking-widest mb-4">
            Platform Stats
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
            Trusted by <span className="text-[#EA580C]">thousands</span> across India
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {CARD_DEFS.map((s) => {
            const rawNum = getValue(s.key);
            const value  = rawNum !== null ? fmt(rawNum) : null;

            const inner = (
              <div className="stat-card group relative overflow-hidden rounded-2xl border border-slate-200 p-6 sm:p-8 text-center cursor-default transition-all duration-300 hover:-translate-y-1.5 bg-white shadow-sm hover:shadow-md hover:border-[#F59E0B]">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#F59E0B] rounded-t-2xl" />

                <div className="relative">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-[#F59E0B] flex items-center justify-center mx-auto mb-4 text-[#0F172A] shadow-md">
                    {s.icon}
                  </div>

                  {/* Value */}
                  {loading ? (
                    <div className="h-10 w-20 mx-auto rounded-lg bg-slate-100 animate-pulse mb-2" />
                  ) : error || value === null ? (
                    <p className="text-sm text-[#64748B] italic mb-1">—</p>
                  ) : (
                    <p className="text-3xl sm:text-4xl font-display font-bold text-[#EA580C] mb-1">
                      <AnimatedCounter target={value} />
                    </p>
                  )}
                  <p className="text-[15px] text-[#334155] font-semibold">{s.label}</p>
                </div>
              </div>
            );

            return s.link
              ? <Link key={s.label} to={s.link} className="block hover:no-underline">{inner}</Link>
              : <div key={s.label}>{inner}</div>;
          })}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
    </section>
  );
}
