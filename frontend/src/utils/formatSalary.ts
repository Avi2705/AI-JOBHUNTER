// src/utils/formatSalary.ts

/**
 * Formats a salary range object into a human‑readable string.
 * Automatically handles integer values stored in Lakhs (e.g., from: 2, to: 4),
 * full amounts in Rupees (e.g., 200000), or USD amounts.
 */
export const formatSalary = (
  salaryRange?: { from?: number; to?: number; currency?: string } | null
): string => {
  if (!salaryRange) return "Salary not disclosed";

  const { from, to, currency = "INR" } = salaryRange;

  // Treat as undisclosed if both bounds are missing or both are 0
  if (
    (from === undefined || from === null || from === 0) &&
    (to === undefined || to === null || to === 0)
  ) {
    return "Salary not disclosed";
  }

  const fmt = (val?: number) => {
    if (val === undefined || val === null || val === 0) return "";

    if (currency === "INR") {
      // If val is stored as Lakhs directly (e.g. 2, 4, 6, 12, 25)
      if (val < 100) {
        return `₹${val}L`;
      }
      // If val is stored as full Rupees (e.g. 200000 -> 2L)
      if (val >= 100000) {
        const lakhs = (val / 100000).toFixed(1).replace(/\.0$/, "");
        return `₹${lakhs}L`;
      }
      // If val is in thousands (e.g. 50000 -> 50k)
      if (val >= 1000) {
        return `₹${Math.round(val / 1000)}k`;
      }
      return `₹${val}`;
    } else {
      // USD currency handling
      const symbol = "$";
      if (val >= 1000) {
        return `${symbol}${Math.round(val / 1000)}k`;
      }
      return `${symbol}${val}k`;
    }
  };

  const fromStr = fmt(from);
  const toStr = fmt(to);

  if (fromStr && toStr) {
    if (fromStr === toStr) return `${fromStr} LPA`;
    return `${fromStr} – ${toStr} LPA`;
  }
  
  const single = fromStr || toStr;
  if (single) return `${single} LPA`;

  return "Salary not disclosed";
};
