/**
 * General helper utilities.
 */

/**
 * Find the intersection of two arrays (case-insensitive for strings).
 */
function intersection(arr1, arr2) {
  if (!arr1 || !arr2) return [];
  const set2 = new Set(arr2.map(s => (typeof s === 'string' ? s.toLowerCase() : s)));
  return arr1.filter(item => set2.has(typeof item === 'string' ? item.toLowerCase() : item));
}

/**
 * Calculate the number of days between two dates.
 */
function daysBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffMs = d2.getTime() - d1.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Create a pagination helper.
 * @param {number} page - Current page (1-indexed)
 * @param {number} limit - Items per page
 * @returns {{ offset: number, limit: number }}
 */
function paginate(page = 1, limit = 20) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20));
  return { offset: (p - 1) * l, limit: l, page: p };
}

/**
 * Calculate standard deviation of an array of numbers.
 */
function standardDeviation(values) {
  if (values.length === 0) return 0;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map(v => Math.pow(v - avg, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
}

module.exports = { intersection, daysBetween, paginate, standardDeviation };
