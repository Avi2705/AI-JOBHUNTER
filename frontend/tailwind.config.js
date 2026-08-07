/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    // Removed: "./node_modules/@tremor/**" — Tremor no longer used
    // Scanning node_modules added 1-3s to every HMR rebuild
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
      },
      colors: {
        brand: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
      },
    },
  },
  plugins: [
    require("daisyui"),
    require("@tailwindcss/forms"),
  ],
  daisyui: {
    themes: [
      {
        jobhunter: {
          "primary":          "#2563eb",
          "primary-content":  "#ffffff",
          "secondary":        "#f1f5f9",
          "secondary-content":"#1e293b",
          "accent":           "#0ea5e9",
          "neutral":          "#1e293b",
          "base-100":         "#ffffff",
          "base-200":         "#f8fafc",
          "base-300":         "#f1f5f9",
          "base-content":     "#1e293b",
          "info":             "#0ea5e9",
          "success":          "#22c55e",
          "warning":          "#f59e0b",
          "error":            "#ef4444",
        },
      },
    ],
    darkTheme: false,
    base: true,
    styled: true,
    utils: true,
    logs: false,
  },
};
