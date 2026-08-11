import React, { useEffect, useState } from "react";
import { contentService } from "../../services/contentService";
import CompanyLogo from "../ui/CompanyLogo";
import "./LogoSlider.css";

const FALLBACK_BRANDS = [
  { name: "Google",    color: "#4285F4" },
  { name: "Microsoft", color: "#00A4EF" },
  { name: "Amazon",    color: "#FF9900" },
  { name: "Flipkart",  color: "#2874F0" },
  { name: "Swiggy",    color: "#FC8019" },
  { name: "Zomato",    color: "#CB202D" },
  { name: "Infosys",   color: "#007CC3" },
  { name: "TCS",       color: "#1B5FAD" },
  { name: "Razorpay",  color: "#3395FF" },
  { name: "Zepto",     color: "#7B2FBE" },
];

function BrandChip({ name, logoUrl, color }) {
  return (
    <div
      className="flex items-center gap-2.5 mx-6 sm:mx-10 shrink-0 opacity-50 hover:opacity-90 transition-opacity duration-300 cursor-default"
      title={name}
    >
      {logoUrl ? (
        <CompanyLogo companyName={name} logoUrl={logoUrl} size="sm" />
      ) : (
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
          style={{ background: color || "#4f46e5" }}
        >
          {name.charAt(0)}
        </div>
      )}
      <span className="text-sm font-semibold text-[#a0a0c8] whitespace-nowrap">{name}</span>
    </div>
  );
}

export default function LogoSlider() {
  const [brands, setBrands] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    contentService.getCompanies()
      .then((res) => {
        const companies = res.data || [];
        if (companies.length >= 4) {
          setBrands(companies.slice(0, 20).map((c) => ({
            name:    c.companyName || "Company",
            logoUrl: c.companyLogo || "",
          })));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const display = (loaded && brands.length >= 4)
    ? brands
    : FALLBACK_BRANDS.map((b) => ({ name: b.name, logoUrl: "", color: b.color }));

  const doubled = [...display, ...display];

  return (
    <section
      className="relative py-8 overflow-hidden"
      style={{ background: "var(--bg-card)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      aria-label="Companies hiring on JobHunter"
    >
      {/* Fade edges */}
      <div
        className="absolute inset-y-0 left-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to right, var(--bg-card), transparent)" }}
      />
      <div
        className="absolute inset-y-0 right-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to left, var(--bg-card), transparent)" }}
      />

      <p className="text-center text-[10px] font-bold text-[#5a5a80] uppercase tracking-[0.2em] mb-5">
        Companies hiring on JobHunter
      </p>

      <div className="flex logo-marquee">
        {doubled.map((brand, i) => (
          <BrandChip key={i} name={brand.name} logoUrl={brand.logoUrl} color={brand.color} />
        ))}
      </div>
    </section>
  );
}
