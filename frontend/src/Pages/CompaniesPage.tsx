import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Briefcase, X, Search, ArrowRight } from "lucide-react";
import { contentService } from "../services/contentService";
import CompanyLogo from "../components/ui/CompanyLogo";

interface Company {
  _id:         string;
  companyName: string;
  companyLogo: string;
  companySize: string;
  jobCount:    number;
  source:      "internal" | "external";
  sources?:    string[];
}

// ── Company card skeleton ─────────────────────────────────────────────────────
function CompanyCardSkeleton() {
  return (
    <div
      className="rounded-2xl border border-white/8 p-5 animate-pulse"
      style={{ background: "var(--bg-card-2)" }}
      aria-hidden="true"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl shrink-0" style={{ background: "rgba(255,255,255,0.07)" }} />
        <div className="flex-1 space-y-2">
          <div className="h-4 rounded-md w-3/4"  style={{ background: "rgba(255,255,255,0.07)" }} />
          <div className="h-3 rounded-md w-1/2"  style={{ background: "rgba(255,255,255,0.05)" }} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-white/6">
        <div className="h-3 rounded-md w-1/3" style={{ background: "rgba(255,255,255,0.05)" }} />
      </div>
    </div>
  );
}

// ── Company avatar fallback ───────────────────────────────────────────────────
function Avatar({ name, logoUrl }: { name: string; logoUrl: string }) {
  const [err, setErr] = React.useState(false);
  const colors = [
    "from-indigo-600 to-violet-700", "from-emerald-600 to-teal-700",
    "from-rose-600 to-pink-700",     "from-amber-600 to-orange-700",
    "from-sky-600 to-blue-700",      "from-violet-600 to-purple-700",
  ];
  const color  = colors[(name?.charCodeAt(0) || 0) % colors.length];
  const initial = (name || "?").charAt(0).toUpperCase();

  if (logoUrl && !err) {
    return (
      <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-[#111128] shrink-0">
        <img src={logoUrl} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
      </div>
    );
  }
  return (
    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0 border border-white/10`}>
      <span className="text-white font-bold text-xl select-none">{initial}</span>
    </div>
  );
}

// ── Company card ──────────────────────────────────────────────────────────────
function CompanyCard({ company }: { company: Company }) {
  const navigate = useNavigate();
  const go = () => navigate(`/jobs?search=${encodeURIComponent(company.companyName)}`);

  return (
    <div
      onClick={go}
      onKeyDown={(e) => e.key === "Enter" && go()}
      role="button"
      tabIndex={0}
      aria-label={`View jobs at ${company.companyName}`}
      className="group relative rounded-2xl border border-white/8 p-5 cursor-pointer transition-all duration-250 hover:border-indigo-500/40 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_20px_rgba(79,70,229,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
      style={{ background: "var(--bg-card-2)" }}
    >
      {/* Top accent on hover */}
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />

      <div className="flex items-center gap-4">
        <Avatar name={company.companyName} logoUrl={company.companyLogo} />
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-[#f0f0ff] text-sm truncate group-hover:text-indigo-300 transition-colors">
            {company.companyName}
          </h3>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {company.companySize && (
              <span className="text-xs text-[#5a5a80]">{company.companySize} employees</span>
            )}
            <span className="flex items-center gap-1 text-xs font-semibold text-indigo-400">
              <Briefcase size={10} />
              {company.jobCount} open {company.jobCount !== 1 ? "positions" : "position"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/6 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#5a5a80] group-hover:text-indigo-400 transition-colors flex items-center gap-1">
          View open positions
          <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
        </span>
        {company.source === "internal" && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            Verified
          </span>
        )}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");

  useEffect(() => {
    contentService.getCompanies()
      .then((res) => setCompanies((res.data as Company[]) || []))
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = companies.filter((c) =>
    c.companyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-16" style={{ background: "var(--bg-base)" }}>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div
        className="relative py-10 px-4 border-b border-white/7 overflow-hidden"
        style={{ background: "linear-gradient(180deg, var(--bg-card) 0%, transparent 100%)" }}
      >
        {/* Orb */}
        <div
          className="absolute right-1/4 top-0 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(79,70,229,0.08) 0%, transparent 70%)" }}
        />
        <div className="max-w-6xl mx-auto relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-bold uppercase tracking-wider mb-4">
            <Building2 size={11} />
            Company Directory
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#f0f0ff] mb-2">
            Companies <span className="gradient-text">Hiring Now</span>
          </h1>
          <p className="text-[#5a5a80] text-sm">
            {companies.length > 0
              ? `${companies.length} companies with active job listings`
              : "Discover companies hiring across India"}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Search */}
        <div className="relative max-w-sm mb-8">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5a80]" />
          <input
            type="text"
            placeholder="Search companies…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-9 rounded-xl border border-white/8 bg-[#0d0d24] text-sm text-[#f0f0ff] placeholder-[#5a5a80] outline-none focus:border-indigo-500/50 transition-all"
            aria-label="Search companies"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5a80] hover:text-rose-400 transition-colors"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <CompanyCardSkeleton key={i} />)}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div
              className="w-14 h-14 rounded-2xl border border-white/8 flex items-center justify-center mb-4"
              style={{ background: "var(--bg-card-2)" }}
            >
              <Building2 size={24} className="text-[#5a5a80]" />
            </div>
            <h3 className="font-display font-bold text-[#f0f0ff] text-lg mb-2">No companies found</h3>
            <p className="text-[#5a5a80] text-sm mb-5">
              {search ? "Try a different search term." : "No companies with active listings yet."}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="btn-neon px-5 py-2.5 text-sm rounded-xl"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((company) => (
              <CompanyCard key={`${company.source}-${company._id}`} company={company} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
