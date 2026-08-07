import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const CATEGORIES = [
  { label: "Technology",    icon: "fa-laptop-code" },
  { label: "Marketing",     icon: "fa-bullhorn" },
  { label: "Design",        icon: "fa-pen-nib" },
  { label: "Finance",       icon: "fa-chart-line" },
  { label: "Sales",         icon: "fa-handshake" },
  { label: "Remote",        icon: "fa-house-laptop" },
];

export default function Hero() {
  const navigate = useNavigate();
  const [search, setSearch]     = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search)   params.set("search",   search);
    if (location) params.set("location", location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 pt-28 pb-20 px-4">
      {/* Decorative circles */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-blue-400 opacity-20 rounded-full" />
      <div className="absolute -bottom-16 -left-16 w-60 h-60 bg-blue-800 opacity-20 rounded-full" />

      <div className="relative max-w-4xl mx-auto text-center text-white">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          260+ new jobs added today
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-4">
          Find Your Dream Job <br className="hidden sm:block" />
          <span className="text-yellow-300">in India & Beyond</span>
        </h1>
        <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
          Search from 500+ jobs across Bangalore, Chennai, Hyderabad, Mumbai,
          Delhi, Kolkata and more.
        </p>

        {/* Search bar */}
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto"
        >
          <div className="flex items-center gap-3 flex-1 px-4 py-2.5 border border-gray-200 rounded-xl bg-white">
            <i className="fa-solid fa-magnifying-glass text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Job title, keyword or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 text-gray-800 text-sm outline-none bg-transparent placeholder-gray-400 min-w-0"
            />
          </div>

          <div className="flex items-center gap-3 flex-1 px-4 py-2.5 border border-gray-200 rounded-xl bg-white">
            <i className="fa-solid fa-location-dot text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="City or state (e.g. Bangalore)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 text-gray-800 text-sm outline-none bg-transparent placeholder-gray-400 min-w-0"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-2.5 rounded-xl transition-colors shrink-0 flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-magnifying-glass text-sm" />
            Search
          </button>
        </form>

        {/* Category pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <span className="text-blue-200 text-sm self-center mr-1">Popular:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => navigate(`/jobs?search=${cat.label}`)}
              className="flex items-center gap-2 bg-white/15 hover:bg-white/30 active:bg-white/40 transition text-white text-sm px-4 py-1.5 rounded-full border border-white/20 hover:border-white/40"
            >
              <i className={`fa-solid ${cat.icon} text-xs`} />
              {cat.label}
            </button>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 text-blue-200 text-xs">
          {[
            { icon: "fa-shield-halved", text: "Verified Companies" },
            { icon: "fa-bolt",          text: "Apply in 1 Click"  },
            { icon: "fa-robot",         text: "AI Match Score"    },
          ].map((b) => (
            <span key={b.text} className="flex items-center gap-1.5">
              <i className={`fa-solid ${b.icon}`} />
              {b.text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
