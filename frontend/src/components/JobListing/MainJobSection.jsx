import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Search, X, ChevronLeft, ChevronRight,
  SlidersHorizontal, AlertCircle, RefreshCw, MapPin,
} from "lucide-react";
import JobCard from "../job-seeker/JobCard";
import { JobCardSkeleton } from "../job-seeker/Skeleton";
import EmptyState from "../job-seeker/EmptyState";
import FilterPopover, { countActiveFilters, activeFilterChips } from "./FilterPopover";
import { contentService } from "../../services/contentService";
import { userService } from "../../services/userService";
import { toast } from "react-hot-toast";

const LIMIT     = 12;
const SKELETONS = Array(8).fill(null);

const INITIAL_FILTERS = {
  search: "",
  location: "",
  datePosted: "",
  jobTypes: [],
  experience: 30,
  salaryRange: { from: 0, to: 10_000_000_000 },
  workMode: [],
};

// ── smart pagination range ─────────────────────────────────────────────────
function pageRange(current, total) {
  const delta = 2;
  const range = [];
  const left  = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);
  range.push(1);
  if (left > 2) range.push("...");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < total - 1) range.push("...");
  if (total > 1) range.push(total);
  return range;
}

export default function MainJobSection() {
  const navigate       = useNavigate();
  const [searchParams] = useSearchParams();
  const { userData }   = useSelector((s) => s.auth);

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    search:   searchParams.get("search")   || "",
    location: searchParams.get("location") || "",
  });
  const [searchInput,   setSearchInput]   = useState(filters.search);
  const [locationInput, setLocationInput] = useState(filters.location);
  const [jobs,          setJobs]          = useState([]);
  const [savedJobIds,   setSavedJobIds]   = useState([]);
  const [total,         setTotal]         = useState(0);
  const [page,          setPage]          = useState(1);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState("");
  const [filterOpen,    setFilterOpen]    = useState(false);

  const prevQueryRef    = useRef("");
  const isFirstRender   = useRef(true);
  const filterButtonRef = useRef(null);

  const [appliedJobIds, setAppliedJobIds] = useState([]);

  /* ── sync saved & applied job IDs ────────────────────────────────────────── */
  useEffect(() => {
    if (userData?.userProfile?.savedJobs) {
      const ids = userData.userProfile.savedJobs.map((id) =>
        typeof id === "object" ? id._id || id.id : String(id)
      );
      setSavedJobIds(ids);
    }
    if (userData?.userProfile?.applications) {
      const ids = userData.userProfile.applications.map((app) =>
        typeof app === "object" ? app._id || app.id || app.job : String(app)
      );
      setAppliedJobIds(ids);
    }
  }, [userData]);

  /* ── fetch jobs ─────────────────────────────────────────────────────────── */
  const fetchJobs = useCallback(async (currentPage) => {
    setLoading(true);
    setError("");
    try {
      const res  = await contentService.getJobs({ ...filters, page: currentPage, limit: LIMIT });
      const data = res?.data || res;
      setJobs(data?.jobs   || []);
      setTotal(data?.total || 0);
    } catch {
      setError("We couldn't load these jobs. Please try again.");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const queryKey = JSON.stringify(filters);
    const changed  = queryKey !== prevQueryRef.current;
    let targetPage = page;
    if (isFirstRender.current || changed) {
      targetPage = 1;
      setPage(1);
      prevQueryRef.current  = queryKey;
      isFirstRender.current = false;
    }
    const t = setTimeout(() => fetchJobs(targetPage), 300);
    return () => clearTimeout(t);
  }, [filters, page, fetchJobs]);

  /* ── handlers ───────────────────────────────────────────────────────────── */
  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((p) => ({ ...p, search: searchInput, location: locationInput }));
  };

  const handleToggleSave = async (jobId) => {
    if (!userData) {
      navigate("/login", { state: { from: window.location } });
      return;
    }
    const isSaved = savedJobIds.includes(jobId);
    try {
      if (isSaved) {
        await userService.removeSavedJob(jobId);
        setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
        toast.success("Job removed from saved list.");
      } else {
        await userService.saveJob(jobId);
        setSavedJobIds((prev) => [...prev, jobId]);
        toast.success("Job saved!");
      }
    } catch (err) {
      toast.error(err?.message || "Could not update saved job.");
    }
  };

  const clearAllFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSearchInput("");
    setLocationInput("");
  };

  const removeChip = (chip) => {
    setFilters((p) => {
      const next = { ...p };
      if (chip.key.startsWith("type-"))  next.jobTypes  = p.jobTypes.filter((t) => `type-${t}` !== chip.key);
      if (chip.key.startsWith("mode-"))  next.workMode  = p.workMode.filter((m) => `mode-${m}` !== chip.key);
      if (chip.key === "date")           next.datePosted = "";
      if (chip.key === "exp")            next.experience = 30;
      if (chip.key === "salary")         next.salaryRange = { from: 0, to: 10_000_000_000 };
      return next;
    });
  };

  /* ── derived ─────────────────────────────────────────────────────────────── */
  const totalPages  = Math.ceil(total / LIMIT);
  const filterCount = countActiveFilters(filters);
  const chips       = activeFilterChips(filters);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">

      {/* ── SEARCH + FILTER ROW ────────────────────────────────────────────── */}
      <form
        onSubmit={handleSearch}
        role="search"
        className="flex gap-2 mb-4 items-stretch"
      >
        {/* Job keyword input */}
        <div className="flex items-center gap-2.5 flex-1 px-3.5 rounded-xl border border-slate-200 bg-slate-100 hover:border-[#F59E0B] focus-within:border-[#F59E0B] focus-within:bg-white transition-all h-12 min-w-[160px]">
          <Search size={16} className="text-[#64748B] shrink-0" />
          <input
            type="text"
            placeholder="Job title, skill or company"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="flex-1 bg-transparent text-[#0F172A] text-[15px] outline-none placeholder-slate-400 min-w-0 h-full font-medium"
            aria-label="Search jobs"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Location input */}
        <div className="flex items-center gap-2.5 flex-1 max-w-[220px] px-3.5 rounded-xl border border-slate-200 bg-slate-100 hover:border-[#F59E0B] focus-within:border-[#F59E0B] focus-within:bg-white transition-all h-12 hidden sm:flex">
          <MapPin size={16} className="text-[#64748B] shrink-0" />
          <input
            type="text"
            placeholder="City or location"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="flex-1 bg-transparent text-[#0F172A] text-[15px] outline-none placeholder-slate-400 min-w-0 h-full font-medium"
            aria-label="Search location"
          />
          {locationInput && (
            <button
              type="button"
              onClick={() => setLocationInput("")}
              aria-label="Clear location"
              className="text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Search button */}
        <button
          type="submit"
          className="h-12 px-5 flex items-center justify-center gap-2 text-[15px] font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#EA580C] hover:text-white rounded-xl shrink-0 transition-colors shadow-sm"
        >
          <Search size={15} strokeWidth={2.5} />
          <span className="hidden sm:inline">Search</span>
        </button>

        {/* Filter button — same height */}
        <div className="relative shrink-0" ref={filterButtonRef}>
          <button
            type="button"
            onClick={() => setFilterOpen((p) => !p)}
            aria-expanded={filterOpen}
            aria-haspopup="dialog"
            className={`h-12 flex items-center gap-2 px-4 rounded-xl border text-[15px] font-semibold transition-all ${
              filterOpen || filterCount > 0
                ? "bg-[#F59E0B]/15 border-[#F59E0B] text-[#EA580C]"
                : "bg-slate-100 border-slate-200 text-[#0F172A] hover:border-[#F59E0B] hover:text-[#EA580C]"
            }`}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filters</span>
            {filterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#F59E0B] text-[#0F172A] text-[11px] font-bold flex items-center justify-center">
                {filterCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <FilterPopover
              filters={filters}
              onApply={(draft) => setFilters((p) => ({ ...p, ...draft }))}
              onClose={() => setFilterOpen(false)}
            />
          )}
        </div>
      </form>

      {/* ── ACTIVE FILTER CHIPS ───────────────────────────────────────────── */}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <span className="text-[14px] text-[#64748B] font-semibold">Active filters:</span>
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => removeChip(chip)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#EA580C] text-[13px] font-semibold hover:bg-slate-200 transition-all"
              aria-label={`Remove filter: ${chip.label}`}
            >
              {chip.label}
              <X size={12} strokeWidth={2.5} />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[14px] text-[#64748B] hover:text-[#EA580C] underline underline-offset-2 transition-colors ml-1 font-medium"
          >
            Clear all
          </button>
        </div>
      )}

      {/* ── RESULTS COUNT ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-[15px] text-[#334155]">
          {loading ? (
            <span className="text-[#64748B]">Searching…</span>
          ) : error ? null : (
            <>
              <span className="font-bold text-[#0F172A]">{total.toLocaleString()}</span>
              {" "}job{total !== 1 ? "s" : ""} found
              {filters.search && (
                <span className="text-[#64748B]"> for "{filters.search}"</span>
              )}
            </>
          )}
        </p>
      </div>

      {/* ── LOADING SKELETONS ─────────────────────────────────────────────── */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SKELETONS.map((_, i) => <JobCardSkeleton key={i} />)}
        </div>
      )}

      {/* ── ERROR STATE ───────────────────────────────────────────────────── */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
            <AlertCircle size={24} className="text-rose-400" />
          </div>
          <h3 className="font-display font-bold text-[#f0f0ff] text-lg mb-2">
            Unable to load jobs
          </h3>
          <p className="text-[#5a5a80] text-sm mb-6 max-w-sm">
            Something went wrong while loading jobs. Please try again.
          </p>
          <button
            onClick={() => fetchJobs(page)}
            className="btn-neon inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
          >
            <RefreshCw size={14} />
            Try Again
          </button>
        </div>
      )}

      {/* ── EMPTY STATE ───────────────────────────────────────────────────── */}
      {!loading && !error && jobs.length === 0 && (
        <EmptyState
          icon={Search}
          title="No matching jobs found"
          description="Try adjusting your search keywords or clearing some filters."
          actionText="Clear All Filters"
          onActionClick={clearAllFilters}
        />
      )}

      {/* ── JOB GRID ──────────────────────────────────────────────────────── */}
      {!loading && !error && jobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              isSaved={savedJobIds.includes(job._id)}
              isApplied={appliedJobIds.includes(job._id)}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}

      {/* ── PAGINATION ────────────────────────────────────────────────────── */}
      {totalPages > 1 && !loading && !error && (
        <div className="flex items-center justify-center gap-1.5 mt-10" role="navigation" aria-label="Pagination">
          {/* Prev */}
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            aria-label="Previous page"
            className="w-9 h-9 rounded-xl border border-white/8 bg-white/4 text-[#a0a0c8] hover:text-[#f0f0ff] hover:border-indigo-500/30 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={15} />
          </button>

          {pageRange(page, totalPages).map((p, i) =>
            p === "..." ? (
              <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-[#5a5a80] text-sm">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => setPage(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                  p === page
                    ? "bg-indigo-600 text-white shadow-[0_0_16px_rgba(79,70,229,0.4)]"
                    : "border border-white/8 bg-white/4 text-[#a0a0c8] hover:text-[#f0f0ff] hover:border-indigo-500/30"
                }`}
              >
                {p}
              </button>
            )
          )}

          {/* Next */}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            aria-label="Next page"
            className="w-9 h-9 rounded-xl border border-white/8 bg-white/4 text-[#a0a0c8] hover:text-[#f0f0ff] hover:border-indigo-500/30 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
