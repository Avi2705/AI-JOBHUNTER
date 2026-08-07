import React, { useEffect, useState } from "react";
import { contentService } from "../services/contentService";
import DisclaimerBanner   from "../components/Common/DisclaimerBanner";

interface Company {
  _id:         string;
  companyName: string;
  companyLogo: string;
  companySize: string;
  jobCount:    number;
  source:      "internal" | "external";
  sources?:    string[];
  socialProfiles?: Record<string, string>;
}

const DEFAULT_LOGO = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

function CompanyCard({ company }: { company: Company }) {
  return (
    <div className="bg-white border border-base-200 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl border border-base-200 bg-base-100 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={company.companyLogo || DEFAULT_LOGO}
            alt={company.companyName}
            className="w-12 h-12 object-contain"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = DEFAULT_LOGO; }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{company.companyName}</h3>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {company.companySize && (
              <span className="text-xs text-gray-500">{company.companySize} employees</span>
            )}
            <span className="text-xs text-blue-600 font-medium">
              {company.jobCount} {company.jobCount === 1 ? "job" : "jobs"}
            </span>
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
          company.source === "internal"
            ? "bg-green-50 text-green-700"
            : "bg-sky-50 text-sky-600"
        }`}>
          {company.source === "internal" ? "Direct" : "Job Board"}
        </span>
      </div>

      {company.source === "external" && company.sources?.length && (
        <div className="flex gap-1 mt-3 flex-wrap">
          {company.sources.slice(0, 3).map((s) => (
            <span key={s} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md capitalize">
              {s}
            </span>
          ))}
        </div>
      )}

      {company.source === "internal" && company.socialProfiles && (
        <div className="flex gap-3 mt-3">
          {company.socialProfiles.linkedin && (
            <a href={company.socialProfiles.linkedin} target="_blank" rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-700 text-sm">
              <i className="fa-brands fa-linkedin" />
            </a>
          )}
          {company.socialProfiles.portfolioWebsite && (
            <a href={company.socialProfiles.portfolioWebsite} target="_blank" rel="noopener noreferrer"
              className="text-gray-500 hover:text-primary text-sm">
              <i className="fa-solid fa-globe" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function CompaniesPage() {
  const [companies,   setCompanies]   = useState<Company[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "internal" | "external">("all");

  useEffect(() => {
    contentService.getCompanies()
      .then((res) => setCompanies((res.data as Company[]) || []))
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = companies.filter((c) => {
    const matchesSearch = c.companyName.toLowerCase().includes(search.toLowerCase());
    const matchesSource = sourceFilter === "all" || c.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  const internalCount = companies.filter((c) => c.source === "internal").length;
  const externalCount = companies.filter((c) => c.source === "external").length;

  return (
    <div className="mt-16 min-h-screen bg-base-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <DisclaimerBanner />

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Companies Hiring Now</h1>
          <p className="text-gray-500 text-sm mt-1">
            {companies.length} companies · {internalCount} direct employers · {externalCount} from job boards
          </p>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search companies…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered w-full pl-9 bg-white"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "internal", "external"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setSourceFilter(f)}
                className={`btn btn-sm capitalize ${
                  sourceFilter === f
                    ? "bg-blue-600 text-white border-0"
                    : "bg-white text-gray-600 border border-gray-300"
                }`}
              >
                {f === "all" ? "All" : f === "internal" ? "Direct" : "Job Boards"}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(null).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-base-200 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-base-300 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-base-300 rounded w-3/4" />
                    <div className="h-3 bg-base-300 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <i className="fa-solid fa-building text-4xl mb-4" />
            <p className="font-medium text-gray-600">No companies found</p>
            <p className="text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((company) => (
              <CompanyCard key={`${company.source}-${company._id}`} company={company} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
