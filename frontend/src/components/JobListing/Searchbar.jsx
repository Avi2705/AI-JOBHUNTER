import React, { useEffect, useRef, useState } from "react";
import { contentService } from "../../services/contentService";

export default function Searchbar({ search, setSearch, setSelectedLocation }) {
  const [locationQuery,  setLocationQuery]  = useState("");
  const [suggestions,    setSuggestions]    = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!locationQuery.trim()) { setSuggestions([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await contentService.getJobLocations(locationQuery);
        setSuggestions(res.data || []);
        setShowSuggestions(true);
      } catch { setSuggestions([]); }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [locationQuery]);

  const pickLocation = (val) => {
    setLocationQuery(val);
    setSelectedLocation(val);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <div className="bg-white border border-base-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row gap-2 mb-4">
      {/* Keyword */}
      <div className="flex items-center gap-2 flex-1 bg-base-100 rounded-xl px-4 py-2.5">
        <i className="fa-solid fa-magnifying-glass text-gray-400 text-sm" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Job title, keyword or skill"
          className="flex-1 text-sm bg-transparent outline-none text-gray-800 placeholder-gray-400"
        />
        {search && (
          <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600">
            <i className="fa-solid fa-xmark text-xs" />
          </button>
        )}
      </div>

      {/* Location */}
      <div className="relative flex items-center gap-2 flex-1 bg-base-100 rounded-xl px-4 py-2.5">
        <i className="fa-solid fa-location-dot text-gray-400 text-sm" />
        <input
          type="text"
          value={locationQuery}
          onChange={(e) => { setLocationQuery(e.target.value); setSelectedLocation(""); }}
          placeholder="City, state or remote"
          className="flex-1 text-sm bg-transparent outline-none text-gray-800 placeholder-gray-400"
        />
        {locationQuery && (
          <button onClick={() => { setLocationQuery(""); setSelectedLocation(""); setSuggestions([]); }} className="text-gray-400 hover:text-gray-600">
            <i className="fa-solid fa-xmark text-xs" />
          </button>
        )}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-base-200 rounded-xl shadow-lg z-20 overflow-hidden">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => pickLocation(s)}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-base-100 flex items-center gap-2">
                <i className="fa-solid fa-location-dot text-gray-400 text-xs" />{s}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => setSelectedLocation(locationQuery)}
        className="btn btn-primary text-white px-6 rounded-xl shrink-0"
      >
        Search
      </button>
    </div>
  );
}
