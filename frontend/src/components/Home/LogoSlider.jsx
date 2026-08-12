import React, { useEffect, useState } from "react";
import { contentService } from "../../services/contentService";
import CompanyLogo from "../ui/CompanyLogo";
import "./LogoSlider.css";

const FALLBACK_BRANDS = [
  { name: "Google"    },
  { name: "Microsoft" },
  { name: "Amazon"    },
  { name: "Flipkart"  },
  { name: "Swiggy"    },
  { name: "Zomato"    },
  { name: "Infosys"   },
  { name: "TCS"       },
  { name: "Razorpay"  },
  { name: "Zepto"     },
];

function BrandChip({ name, logoUrl }) {
  return (
    <div
      className="flex items-center gap-2.5 mx-6 sm:mx-10 shrink-0 opacity-70 hover:opacity-100 transition-opacity duration-300 cursor-default"
      title={name}
    >
      <CompanyLogo companyName={name} logoUrl={logoUrl} size="sm" />
      <span className="text-[15px] font-bold text-[#334155] whitespace-nowrap">{name}</span>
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
    : FALLBACK_BRANDS.map((b) => ({ name: b.name, logoUrl: "" }));

  const doubled = [...display, ...display];

  return (
    <section
      className="relative py-8 overflow-hidden bg-[#F8FAFC] border-t border-b border-slate-200"
      aria-label="Companies hiring on JobHunter"
    >
      {/* Fade edges */}
      <div
        className="absolute inset-y-0 left-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to right, #F8FAFC, transparent)" }}
      />
      <div
        className="absolute inset-y-0 right-0 w-28 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to left, #F8FAFC, transparent)" }}
      />

      <p className="text-center text-[12px] font-bold text-[#EA580C] uppercase tracking-[0.2em] mb-5">
        Companies hiring on JobHunter
      </p>

      <div className="flex logo-marquee">
        {doubled.map((brand, i) => (
          <BrandChip key={i} name={brand.name} logoUrl={brand.logoUrl} />
        ))}
      </div>
    </section>
  );
}
