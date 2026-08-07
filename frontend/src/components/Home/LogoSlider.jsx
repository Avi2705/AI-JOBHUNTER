import React, { useEffect, useState, useRef } from "react";
import { contentService } from "../../services/contentService";
import "./LogoSlider.css";

const DEFAULT_LOGO = "https://upload.wikimedia.org/wikipedia/commons/2/2c/Default_pfp.svg";

// ── Fallback brand marks (shown while API loads or if DB is empty) ─────────────
const FALLBACK_BRANDS = [
  { name: "Google",    logo: <svg viewBox="0 0 24 24" className="w-8 h-8"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg> },
  { name: "Microsoft", logo: <svg viewBox="0 0 24 24" className="w-8 h-8"><path fill="#F25022" d="M1 1h10v10H1z"/><path fill="#00A4EF" d="M13 1h10v10H13z"/><path fill="#7FBA00" d="M1 13h10v10H1z"/><path fill="#FFB900" d="M13 13h10v10H13z"/></svg> },
  { name: "Flipkart",  logo: <span className="text-[#2874F0] font-extrabold text-xl tracking-tight">Flipkart</span> },
  { name: "Swiggy",    logo: <span className="text-[#FC8019] font-extrabold text-xl tracking-tight">swiggy</span> },
  { name: "Zomato",    logo: <span className="text-[#CB202D] font-extrabold text-xl tracking-tight">zomato</span> },
  { name: "Amazon",    logo: <span className="text-[#FF9900] font-extrabold text-xl tracking-tight">amazon</span> },
  { name: "Apple",     logo: <svg viewBox="0 0 24 24" className="w-7 h-7"><path fill="#555" d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg> },
];

// ── Company logo item ─────────────────────────────────────────────────────────
function BrandItem({ name, logoUrl, logoJsx }) {
  const [imgError, setImgError] = useState(false);

  if (logoJsx) {
    return (
      <div
        className="flex items-center justify-center mx-8 sm:mx-12 shrink-0 opacity-60 hover:opacity-100 transition-opacity duration-300 cursor-default"
        title={name}
      >
        {logoJsx}
      </div>
    );
  }

  // Logo from DB — show image + name fallback
  return (
    <div
      className="flex items-center gap-2.5 mx-8 sm:mx-12 shrink-0 opacity-60 hover:opacity-100 transition-opacity duration-300 cursor-default"
      title={name}
    >
      {logoUrl && !imgError ? (
        <img
          src={logoUrl}
          alt={name}
          className="w-9 h-9 object-contain rounded-lg"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
          <i className="fa-solid fa-building text-gray-400 text-sm" />
        </div>
      )}
      <span className="text-sm font-semibold text-gray-700 whitespace-nowrap max-w-[120px] truncate">
        {name}
      </span>
    </div>
  );
}

export default function LogoSlider() {
  const [brands, setBrands] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    contentService.getCompanies()
      .then((res) => {
        const companies = (res.data || []) ;
        if (companies.length >= 3) {
          // Use real DB companies
          setBrands(
            companies.slice(0, 20).map((c) => ({
              name:    c.companyName || "Company",
              logoUrl: c.companyLogo || "",
            }))
          );
        }
        // else fall back to static
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // Use DB brands if loaded + enough, else fallback SVGs
  const displayBrands = (loaded && brands.length >= 3)
    ? brands
    : FALLBACK_BRANDS.map((b) => ({ name: b.name, logoJsx: b.logo }));

  // Duplicate for seamless loop
  const doubled = [...displayBrands, ...displayBrands];

  return (
    <section
      className="relative bg-white border-y border-gray-100 py-8 overflow-hidden"
      aria-label="Companies hiring on JobHunter"
    >
      {/* Fade edges */}
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

      <p className="text-center text-xs font-medium text-gray-400 uppercase tracking-widest mb-6">
        Companies hiring on JobHunter
      </p>

      {/* Marquee track */}
      <div className="flex logo-marquee">
        {doubled.map((brand, i) => (
          <BrandItem
            key={i}
            name={brand.name}
            logoUrl={brand.logoUrl}
            logoJsx={brand.logoJsx}
          />
        ))}
      </div>
    </section>
  );
}
