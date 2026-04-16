/**
 * Analytics Controller — placement statistics and insights (admin only).
 */
const db = require('../config/db');

/**
 * GET /api/analytics/overview — summary statistics
 */
async function overview(req, res) {
  const stats = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM students) as total_students,
      (SELECT COUNT(*) FROM students WHERE placement_status = 'placed') as placed_students,
      (SELECT COUNT(*) FROM students WHERE placement_status = 'eligible') as eligible_students,
      (SELECT COUNT(*) FROM companies) as total_companies,
      (SELECT COUNT(*) FROM job_postings WHERE status = 'live') as active_jobs,
      (SELECT COUNT(*) FROM applications) as total_applications,
      (SELECT COALESCE(AVG(final_package), 0) FROM placements) as avg_package,
      (SELECT COALESCE(MAX(final_package), 0) FROM placements) as highest_package,
      (SELECT COALESCE(MIN(final_package), 0) FROM placements WHERE final_package > 0) as lowest_package
  `);

  const row = stats.rows[0];
  const totalStudents = parseInt(row.total_students) || 1;
  const placedStudents = parseInt(row.placed_students);

  // Calculate median package
  const medianResult = await db.query(`
    SELECT final_package FROM placements
    WHERE final_package > 0
    ORDER BY final_package
    LIMIT 1 OFFSET (SELECT COUNT(*) / 2 FROM placements WHERE final_package > 0)
  `);

  res.json({
    totalStudents: parseInt(row.total_students),
    placedStudents,
    eligibleStudents: parseInt(row.eligible_students),
    placementPercentage: Math.round((placedStudents / totalStudents) * 100),
    totalCompanies: parseInt(row.total_companies),
    activeJobs: parseInt(row.active_jobs),
    totalApplications: parseInt(row.total_applications),
    avgPackage: Math.round(parseFloat(row.avg_package) * 100) / 100,
    highestPackage: parseFloat(row.highest_package),
    lowestPackage: parseFloat(row.lowest_package),
    medianPackage: medianResult.rows[0]?.final_package || 0,
  });
}

/**
 * GET /api/analytics/by-branch — placement stats per branch
 */
async function byBranch(req, res) {
  const result = await db.query(`
    SELECT
      s.branch,
      COUNT(*) as total,
      COUNT(CASE WHEN s.placement_status = 'placed' THEN 1 END) as placed,
      COALESCE(AVG(CASE WHEN p.final_package > 0 THEN p.final_package END), 0) as avg_package,
      COALESCE(MAX(p.final_package), 0) as max_package
    FROM students s
    LEFT JOIN placements p ON s.id = p.student_id
    GROUP BY s.branch
    ORDER BY s.branch
  `);

  const branchStats = result.rows.map(row => ({
    branch: row.branch,
    total: parseInt(row.total),
    placed: parseInt(row.placed),
    placementPercentage: Math.round((parseInt(row.placed) / parseInt(row.total)) * 100),
    avgPackage: Math.round(parseFloat(row.avg_package) * 100) / 100,
    maxPackage: parseFloat(row.max_package),
  }));

  res.json({ branchStats });
}

/**
 * GET /api/analytics/by-company — top recruiters
 */
async function byCompany(req, res) {
  const result = await db.query(`
    SELECT
      c.name,
      c.sector,
      COUNT(DISTINCT p.student_id) as offers_made,
      COALESCE(AVG(p.final_package), 0) as avg_package,
      COALESCE(MAX(p.final_package), 0) as max_package,
      COUNT(DISTINCT jp.id) as total_jobs_posted
    FROM companies c
    LEFT JOIN placements p ON c.id = p.company_id
    LEFT JOIN job_postings jp ON c.id = jp.company_id
    GROUP BY c.id, c.name, c.sector
    ORDER BY offers_made DESC
    LIMIT 20
  `);

  res.json({
    topRecruiters: result.rows.map(row => ({
      company: row.name,
      sector: row.sector,
      offersMade: parseInt(row.offers_made),
      avgPackage: Math.round(parseFloat(row.avg_package) * 100) / 100,
      maxPackage: parseFloat(row.max_package),
      totalJobsPosted: parseInt(row.total_jobs_posted),
    })),
  });
}

/**
 * GET /api/analytics/packages — package distribution
 */
async function packages(req, res) {
  const result = await db.query(`
    SELECT
      CASE
        WHEN final_package < 5 THEN '0-5 LPA'
        WHEN final_package < 10 THEN '5-10 LPA'
        WHEN final_package < 15 THEN '10-15 LPA'
        WHEN final_package < 20 THEN '15-20 LPA'
        WHEN final_package < 30 THEN '20-30 LPA'
        ELSE '30+ LPA'
      END as bucket,
      COUNT(*) as count
    FROM placements
    WHERE final_package > 0
    GROUP BY bucket
    ORDER BY MIN(final_package)
  `);

  res.json({ distribution: result.rows });
}

/**
 * GET /api/analytics/trends — year-over-year comparison
 */
async function trends(req, res) {
  const result = await db.query(`
    SELECT
      EXTRACT(YEAR FROM p.offer_date) as year,
      COUNT(*) as placements,
      COALESCE(AVG(p.final_package), 0) as avg_package,
      COALESCE(MAX(p.final_package), 0) as max_package,
      COUNT(DISTINCT p.company_id) as companies
    FROM placements p
    WHERE p.offer_date IS NOT NULL
    GROUP BY EXTRACT(YEAR FROM p.offer_date)
    ORDER BY year DESC
  `);

  res.json({
    trends: result.rows.map(row => ({
      year: parseInt(row.year),
      placements: parseInt(row.placements),
      avgPackage: Math.round(parseFloat(row.avg_package) * 100) / 100,
      maxPackage: parseFloat(row.max_package),
      companies: parseInt(row.companies),
    })),
  });
}

module.exports = { overview, byBranch, byCompany, packages, trends };
