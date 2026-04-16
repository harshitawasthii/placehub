/**
 * Alumni Controller — CRUD and heatmap data.
 */
const db = require('../config/db');

/**
 * GET /api/alumni — list with filters
 */
async function getAll(req, res) {
  const { branch, year, company, city } = req.query;
  let sql = 'SELECT * FROM alumni WHERE 1=1';
  const params = [];
  let paramIndex = 0;

  if (branch) {
    paramIndex++;
    sql += ` AND branch = $${paramIndex}`;
    params.push(branch);
  }
  if (year) {
    paramIndex++;
    sql += ` AND graduation_year = $${paramIndex}`;
    params.push(parseInt(year));
  }
  if (company) {
    paramIndex++;
    sql += ` AND company_name ILIKE $${paramIndex}`;
    params.push(`%${company}%`);
  }
  if (city) {
    paramIndex++;
    sql += ` AND city ILIKE $${paramIndex}`;
    params.push(`%${city}%`);
  }

  sql += ' ORDER BY graduation_year DESC, full_name ASC';
  const result = await db.query(sql, params);

  res.json({ alumni: result.rows });
}

/**
 * POST /api/alumni — submit alumni record
 */
async function create(req, res) {
  const { full_name, branch, graduation_year, company_name, role, city, country, package: pkg, linkedin_url } = req.body;

  const result = await db.query(
    `INSERT INTO alumni (full_name, branch, graduation_year, company_name, role, city, country, package, linkedin_url, submitted_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [full_name, branch, graduation_year, company_name, role, city, country || 'India', pkg, linkedin_url, req.user.id]
  );

  res.status(201).json({ message: 'Alumni record added', alumni: result.rows[0] });
}

/**
 * GET /api/alumni/heatmap — grouped by city + company for visualization
 */
async function heatmap(req, res) {
  const byCity = await db.query(`
    SELECT city, country, COUNT(*) as count,
      ARRAY_AGG(DISTINCT company_name) as companies,
      COALESCE(AVG(package), 0) as avg_package
    FROM alumni
    WHERE city IS NOT NULL
    GROUP BY city, country
    ORDER BY count DESC
  `);

  const byCompany = await db.query(`
    SELECT company_name, COUNT(*) as count,
      ARRAY_AGG(DISTINCT city) as cities,
      COALESCE(AVG(package), 0) as avg_package
    FROM alumni
    WHERE company_name IS NOT NULL
    GROUP BY company_name
    ORDER BY count DESC
  `);

  res.json({
    byCity: byCity.rows.map(r => ({
      city: r.city,
      country: r.country,
      count: parseInt(r.count),
      companies: r.companies,
      avgPackage: Math.round(parseFloat(r.avg_package) * 100) / 100,
    })),
    byCompany: byCompany.rows.map(r => ({
      company: r.company_name,
      count: parseInt(r.count),
      cities: r.cities,
      avgPackage: Math.round(parseFloat(r.avg_package) * 100) / 100,
    })),
  });
}

module.exports = { getAll, create, heatmap };
