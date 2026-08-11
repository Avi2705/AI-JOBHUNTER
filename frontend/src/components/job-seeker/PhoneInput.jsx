import React from "react";
import { Phone, AlertCircle } from "lucide-react";

export const COUNTRY_CODES = [
  { code: "+91", country: "India", flag: "🇮🇳", digits: 10, placeholder: "98765 43210" },
  { code: "+1", country: "USA / Canada", flag: "🇺🇸", digits: 10, placeholder: "(555) 000-0000" },
  { code: "+44", country: "United Kingdom", flag: "🇬🇧", digits: 10, placeholder: "7911 123456" },
  { code: "+971", country: "UAE", flag: "🇦🇪", digits: 9, placeholder: "50 123 4567" },
  { code: "+61", country: "Australia", flag: "🇦🇺", digits: 9, placeholder: "412 345 678" },
  { code: "+49", country: "Germany", flag: "🇩🇪", digits: 11, placeholder: "151 23456789" },
  { code: "+65", country: "Singapore", flag: "🇸🇬", digits: 8, placeholder: "8123 4567" },
];

export default function PhoneInput({
  countryCode = "+91",
  phoneNumber = "",
  onCountryCodeChange,
  onPhoneNumberChange,
  error = "",
  label = "Contact Number",
  required = true,
  className = "",
  id = "phone-input",
}) {
  const currentCountry = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  const handlePhoneChange = (e) => {
    let raw = e.target.value.replace(/\D/g, ""); // Keep only digits
    if (currentCountry.digits && raw.length > currentCountry.digits) {
      raw = raw.slice(0, currentCountry.digits); // Strictly restrict length for India (+91) etc.
    }
    onPhoneNumberChange(raw);
  };

  const handleCountryChange = (e) => {
    const newCode = e.target.value;
    onCountryCodeChange(newCode);
    const newCountry = COUNTRY_CODES.find((c) => c.code === newCode) || COUNTRY_CODES[0];
    if (newCountry.digits && phoneNumber.length > newCountry.digits) {
      onPhoneNumberChange(phoneNumber.slice(0, newCountry.digits));
    }
  };

  return (
    <div className={`profile-field ${className}`}>
      {label && (
        <label htmlFor={id} className="profile-label">
          <Phone size={13} className="profile-label-icon" />
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}

      <div className="flex gap-2">
        {/* Country Code Select */}
        <div className="relative shrink-0 w-32">
          <select
            id={`${id}-country`}
            value={countryCode}
            onChange={handleCountryChange}
            className="profile-input profile-select text-xs font-semibold px-3 py-2.5"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                {c.flag} {c.code}
              </option>
            ))}
          </select>
        </div>

        {/* Number Input */}
        <div className="relative flex-1">
          <input
            type="tel"
            id={id}
            value={phoneNumber}
            onChange={handlePhoneChange}
            maxLength={currentCountry.digits}
            placeholder={currentCountry.placeholder}
            className={`profile-input ${error ? "border-red-500/80 focus:border-red-500" : ""}`}
          />
        </div>
      </div>

      {error ? (
        <div className="flex items-center gap-1.5 mt-1 text-xs text-red-400">
          <AlertCircle size={13} />
          <span>{error}</span>
        </div>
      ) : (
        <p className="text-[11px] text-surface-400 mt-1">
          {currentCountry.country}: Expected exactly {currentCountry.digits} digits.
        </p>
      )}
    </div>
  );
}
