import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Searchbar from "./Searchbar";
import SideBarFilter from "./SideBarFilter";
import JobCard from "./JobCard";
import { contentService } from "../../services/contentService";

const SKELETON = Array(6).fill(null);
const LIMIT = 12;

function JobCardSkeleton() {
  return (
    <div className="bg-white border border-base-200 rounded-2xl p-5 animate-pulse">
      <div className="flex gap-4">
        <div className="w-12 h-12 bg-base-300 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-base-300 rounded w-2/3" />
          <div className="h-3 bg-base-300 rounded w-1/3" />
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <div className="h-6 w-20 bg-base-300 rounded-lg" />
        <div className="h-6 w-16 bg-base-300 rounded-lg" />
      </div>
      <div className="h-3 bg-base-300 rounded w-1/2 mt-3" />
    </div>
  );
}

export default function MainJobSection() {
  const navigate       = useNavigate();
  const [searchParams] = useSearchParams();

  // ── State ──────────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    datePosted:  "",
    jobTypes:    [],
    experience:  30,
    salaryRange: { from: 0, to: 10_000_000_000 },
    workMode:    [],
  });
  const [search,           setSearch]           = useState(searchParams.get("search")   || "");
  const [selectedLocation, setSelectedLocation] = useState(searchParams.get("location") || "");
  const [jobs,    setJobs]    = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [page,    setPage]    = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // ── FIX H-6: single debounced effect ──────────────────────────────────────
  // Previously there were TWO useEffects:
  //   1) one that reset page to 1 on filter/search change
  //   2) one that called fetchJobs on filters/search/page change
  // When filters changed, both fired in the same render cycle, causing
  // fetchJobs to run TWICE — once with old page, once with page=1.
  //
  // Fix: collapse into ONE effect. Track whether filters/search changed
  // using a ref so we can reset page atomically before fetching.

  const isFirstRender = useRef(true);
  const prevQueryKey  = useRef("");

  const fetchJobs = useCallback(
    async (currentPage) => {
      setLoading(true);
      try {
        const res = await contentService.getJobs({
          ...filters,
          search,
          location: selectedLocation,
          page:     currentPage,
          limit:    LIMIT,
        });
        const data = res?.data || res;
        setJobs(data?.jobs  || []);
        setTotal(data?.total || 0);
      } catch {
        setJobs([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    },
    [filters, search, selectedLocation]
  );

  useEffect(() => {
    // Build a key representing the current query (excluding page)
    const queryKey = JSON.stringify({ filters, search, selectedLocation });
    const queryChanged = queryKey !== prevQueryKey.current;

    // On the very first render, or when query params change → reset to page 1
    let targetPage = page;
    if (isFirstRender.current || queryChanged) {
      targetPage = 1;
      setPage(1);
      prevQueryKey.current = queryKey;
      isFirstRender.current = false;
    }

    const timer = setTimeout(() => fetchJobs(targetPage), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, search, selectedLocation, page]);

  const totalPages = Math.ceil(total / LIMIT);

  // ── Pagination helper ──────────────────────────────────────────────────────
  const getPageNumbers = () => {
    const pages = [];
    const range = 2; // pages around current
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - range && i <= page + range)) {
        pages.push(i);
      }
    }
    return pages;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 mt-16">

      {/* Mobile filter toggle */}
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-gray-800">{total}</span> jobs found
        </p>
        <button
          onClick={() => setMobileFiltersOpen((p) => !p)}
          className="btn btn-outline btn-sm gap-2"
        >
          <i className="fa-solid fa-sliders" /> Filters
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative bg-white w-80 h-full overflow-y-auto p-4 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Filters</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
            </div>
            <SideBarFilter filters={filters} setFilters={setFilters} />
          </div>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar — desktop */}
        <div className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-20">
            <SideBarFilter filters={filters} setFilters={setFilters} />
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <Searchbar
            search={search}
            setSearch={setSearch}
            setSelectedLocation={setSelectedLocation}
          />

          {/* Result count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500 hidden lg:block">
              Showing{" "}
              <span className="font-semibold text-gray-800">{jobs.length}</span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800">{total}</span> jobs
            </p>
          </div>

          {/* Job grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4">
              {SKELETON.map((_, i) => <JobCardSkeleton key={i} />)}
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  redirectToDetail={(id) => navigate(`/job/${id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mb-4">
                <i className="fa-solid fa-magnifying-glass text-gray-400 text-2xl" />
              </div>
              <p className="font-semibold text-gray-700 text-lg">No jobs found</p>
              <p className="text-gray-400 text-sm mt-1">
                Try adjusting your filters or search terms
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8 flex-wrap">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-outline btn-sm"
                aria-label="Previous page"
              >
                <i className="fa-solid fa-chevron-left" />
              </button>

              {getPageNumbers().map((p, i, arr) => {
                const prevP = arr[i - 1];
                const showEllipsis = prevP !== undefined && p - prevP > 1;
                return (
                  <React.Fragment key={p}>
                    {showEllipsis && (
                      <span className="btn btn-outline btn-sm btn-disabled">…</span>
                    )}
                    <button
                      onClick={() => setPage(p)}
                      className={`btn btn-sm ${p === page ? "btn-primary text-white" : "btn-outline"}`}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                );
              })}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-outline btn-sm"
                aria-label="Next page"
              >
                <i className="fa-solid fa-chevron-right" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
