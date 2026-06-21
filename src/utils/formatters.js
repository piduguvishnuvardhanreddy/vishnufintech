/**
 * formatters.js — Indian currency & number formatting utilities
 */

/**
 * Format a number as Indian Rupee (₹X,XX,XXX.XX)
 */
export const fmtINR = (n = 0) => {
  const num = typeof n === 'string' ? parseFloat(n) || 0 : n;
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};

/**
 * Format as INR with 2 decimal places
 */
export const fmtINRDecimal = (n = 0) => {
  const num = typeof n === 'string' ? parseFloat(n) || 0 : n;
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/**
 * Format a plain number in Indian system (no ₹)
 */
export const fmtNumber = (n = 0) => {
  const num = typeof n === 'string' ? parseFloat(n) || 0 : n;
  return num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};

/**
 * Parse a raw string (possibly with ₹, commas, etc.) to a float
 */
export const parseINR = (str) => {
  if (typeof str === 'number') return str;
  return parseFloat(String(str).replace(/[₹,\s]/g, '')) || 0;
};

/**
 * Format percentage
 */
export const fmtPct = (n = 0, decimals = 1) => `${n.toFixed(decimals)}%`;

/**
 * Abbreviate large numbers (e.g. 1,25,000 → ₹1.25L)
 */
export const fmtAbbrev = (n = 0) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return fmtINR(n);
};

/**
 * Get current timestamp string (HH:MM AM/PM)
 */
export const getTimestamp = () => {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

/**
 * Format date string
 */
export const fmtDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};
