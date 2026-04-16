/**
 * Company Controller — CRUD and job listing by company.
 */
const db = require('../config/db');

/**
 * GET /api/companies — list all companies
 */
async function getAll(req, res) {
  const result = await db.query('SELECT * FROM companies ORDER BY name ASC');
  res.json({ companies: result.rows });
}

/**
 * POST /api/companies — create company profile
 */
async function create(req, res) {
  const { name, website, sector, description, logo_url } = req.body;
  const userId = req.user.id;

  const result = await db.query(
    `INSERT INTO companies (user_id, name, website, sector, description, logo_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, name, website, sector, description, logo_url]
  );

  res.status(201).json({ message: 'Company created', company: result.rows[0] });
}

/**
 * PUT /api/companies/:id — update company profile
 */
async function update(req, res) {
  const { id } = req.params;
  const { name, website, sector, description, logo_url } = req.body;

  const result = await db.query(
    `UPDATE companies SET
      name = COALESCE($1, name),
      website = COALESCE($2, website),
      sector = COALESCE($3, sector),
      description = COALESCE($4, description),
      logo_url = COALESCE($5, logo_url)
     WHERE id = $6 RETURNING *`,
    [name, website, sector, description, logo_url, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Company not found.' });
  }

  res.json({ message: 'Company updated', company: result.rows[0] });
}

/**
 * GET /api/companies/:id/jobs — all postings by a company
 */
async function getJobs(req, res) {
  const result = await db.query(
    `SELECT jp.*, 
       (SELECT COUNT(*) FROM applications a WHERE a.job_id = jp.id) as applicant_count
     FROM job_postings jp 
     WHERE jp.company_id = $1 
     ORDER BY jp.created_at DESC`,
    [req.params.id]
  );

  res.json({ jobs: result.rows });
}

/**
 * GET /api/companies/:id — get single company
 */
async function getById(req, res) {
  const result = await db.query('SELECT * FROM companies WHERE id = $1', [req.params.id]);
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Company not found.' });
  }
  res.json({ company: result.rows[0] });
}

module.exports = { getAll, create, update, getJobs, getById };
