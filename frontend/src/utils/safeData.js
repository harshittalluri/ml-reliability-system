/**
 * Helper utilities for safe data extraction and formatting.
 * Prevents UI crashes when backend returns null, undefined, NaN, or malformed data.
 */

export function safeArray(val) {
  if (Array.isArray(val)) return val;
  return [];
}

export function safeObject(val) {
  if (val && typeof val === "object" && !Array.isArray(val)) return val;
  return {};
}

export function safeNumber(val, defaultVal = 0) {
  if (val === undefined || val === null || val === "") return defaultVal;
  const num = Number(val);
  return isNaN(num) ? defaultVal : num;
}

export function safePercentage(val, decimals = 2) {
  if (val === undefined || val === null || val === "" || isNaN(Number(val))) {
    return "N/A";
  }
  const num = Number(val);
  const pct = num <= 1 ? num * 100 : num;
  return `${pct.toFixed(decimals)}%`;
}
