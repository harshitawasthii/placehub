/**
 * Drive Timeline Predictor Service.
 * Predicts when companies are likely to visit for placement drives
 * based on historical drive_history data.
 */
const db = require('../config/db');
const { standardDeviation } = require('../utils/helpers');

/**
 * Get predicted drive timeline for all companies in drive_history.
 * Returns array of predictions with confidence bands.
 */
async function getPredictions() {
  const result = await db.query(`
    SELECT
      company_name,
      ARRAY_AGG(month) as months,
      ARRAY_AGG(year) as years,
      ARRAY_AGG(role) as roles,
      ARRAY_AGG(package) as packages,
      ARRAY_AGG(students_selected) as selections,
      COUNT(*) as visit_count
    FROM drive_history
    GROUP BY company_name
    ORDER BY company_name
  `);

  const predictions = result.rows.map(row => {
    const months = row.months.map(Number);
    const packages = row.packages.map(Number).filter(p => p > 0);

    // Calculate average month of arrival
    const avgMonth = Math.round(months.reduce((a, b) => a + b, 0) / months.length);
    const monthStdDev = standardDeviation(months);

    // Determine confidence level based on data consistency
    let confidence = 'low';
    if (row.visit_count >= 3 && monthStdDev <= 1) confidence = 'high';
    else if (row.visit_count >= 2 && monthStdDev <= 2) confidence = 'medium';

    // Average package
    const avgPackage = packages.length > 0
      ? Math.round(packages.reduce((a, b) => a + b, 0) / packages.length * 100) / 100
      : null;

    // Typical roles (unique)
    const typicalRoles = [...new Set(row.roles.filter(Boolean))];

    // Average students selected per visit
    const selections = row.selections.map(Number).filter(s => s > 0);
    const avgSelected = selections.length > 0
      ? Math.round(selections.reduce((a, b) => a + b, 0) / selections.length)
      : null;

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return {
      company: row.company_name,
      predictedMonth: avgMonth,
      predictedMonthName: monthNames[avgMonth - 1] || 'Unknown',
      confidence,
      avgPackage,
      typicalRoles,
      avgStudentsSelected: avgSelected,
      dataPoints: parseInt(row.visit_count),
    };
  });

  return predictions;
}

module.exports = { getPredictions };
