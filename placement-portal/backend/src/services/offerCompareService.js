/**
 * Offer Comparison Service.
 * Compares multiple job offers for a student with cost-of-living adjustments,
 * growth scores, and work-life balance ratings.
 */
const db = require('../config/db');

// City cost-of-living multipliers (higher = cheaper = better purchasing power)
const CITY_MULTIPLIERS = {
  'bangalore': 0.85,
  'bengaluru': 0.85,
  'mumbai': 0.80,
  'hyderabad': 0.90,
  'pune': 0.92,
  'chennai': 0.91,
  'delhi': 0.83,
  'noida': 0.88,
  'gurgaon': 0.85,
  'gurugram': 0.85,
  'kolkata': 0.93,
  'remote': 1.0,
  'work from home': 1.0,
  'wfh': 1.0,
};

// Growth score by company sector (1-10 scale)
const SECTOR_GROWTH = {
  'technology': 9,
  'product': 9,
  'fintech': 8,
  'e-commerce': 7,
  'consulting': 7,
  'services': 5,
  'it services': 5,
  'manufacturing': 4,
  'banking': 6,
  'healthcare': 6,
  'startup': 8,
  'edtech': 7,
  'automotive': 5,
  'telecom': 5,
};

// Work-life balance by company sector (1-10 scale)
const SECTOR_WLB = {
  'technology': 7,
  'product': 7,
  'fintech': 6,
  'e-commerce': 5,
  'consulting': 4,
  'services': 6,
  'it services': 7,
  'manufacturing': 7,
  'banking': 5,
  'healthcare': 6,
  'startup': 4,
  'edtech': 7,
  'automotive': 7,
  'telecom': 7,
};

/**
 * Compare multiple job offers.
 * @param {string[]} jobIds - Array of job posting IDs
 * @returns {Array} Comparison data sorted by adjusted salary
 */
async function compareOffers(jobIds) {
  if (!jobIds || jobIds.length === 0) {
    return [];
  }

  // Fetch jobs with company info
  const placeholders = jobIds.map((_, i) => `$${i + 1}`).join(',');
  const result = await db.query(`
    SELECT jp.*, c.name as company_name, c.sector as company_sector, c.website
    FROM job_postings jp
    JOIN companies c ON jp.company_id = c.id
    WHERE jp.id IN (${placeholders})
  `, jobIds);

  const comparisons = result.rows.map(job => {
    const rawPackage = parseFloat(job.package_max) || parseFloat(job.package_min) || 0;
    const city = (job.location || 'remote').toLowerCase().trim();

    // Find COL multiplier — try exact match, then partial match
    let colMultiplier = CITY_MULTIPLIERS[city];
    if (!colMultiplier) {
      // Try partial matching
      const match = Object.keys(CITY_MULTIPLIERS).find(k => city.includes(k));
      colMultiplier = match ? CITY_MULTIPLIERS[match] : 0.90; // Default multiplier
    }

    const adjustedSalary = Math.round(rawPackage * colMultiplier * 100) / 100;

    const sector = (job.company_sector || 'services').toLowerCase();
    const growthScore = SECTOR_GROWTH[sector] || 5;
    const wlbScore = SECTOR_WLB[sector] || 5;

    // Derive job type label from sector
    let jobTypeLabel = 'Service';
    if (['technology', 'product', 'fintech', 'e-commerce'].includes(sector)) {
      jobTypeLabel = 'Product';
    } else if (sector === 'startup') {
      jobTypeLabel = 'Startup';
    }

    return {
      jobId: job.id,
      title: job.title,
      companyName: job.company_name,
      location: job.location || 'Remote',
      rawPackage,
      colMultiplier,
      adjustedSalary,
      jobType: job.job_type,
      jobTypeLabel,
      growthScore,
      wlbScore,
      overallScore: Math.round((adjustedSalary / rawPackage * 30) + (growthScore * 4) + (wlbScore * 3)),
      requiredSkills: job.required_skills || [],
    };
  });

  // Sort by adjusted salary descending
  return comparisons.sort((a, b) => b.adjustedSalary - a.adjustedSalary);
}

module.exports = { compareOffers };
