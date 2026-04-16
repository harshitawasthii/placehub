/**
 * Job Controller — CRUD, eligible students, drive predictions.
 */
const db = require('../config/db');
const { checkEligibility } = require('../utils/eligibilityCheck');
const { getPredictions } = require('../services/predictorService');
const { paginate } = require('../utils/helpers');

/**
 * GET /api/jobs — list postings with filters
 */
async function getAll(req, res) {
  const { page, limit } = paginate(req.query.page, req.query.limit);
  const { status, branch, cgpa, keyword } = req.query;

  let sql = `
    SELECT jp.*, c.name as company_name, c.sector as company_sector, c.logo_url,
      (SELECT COUNT(*) FROM applications a WHERE a.job_id = jp.id) as applicant_count
    FROM job_postings jp
    JOIN companies c ON jp.company_id = c.id
    WHERE 1=1
  `;
  const params = [];
  let paramIndex = 0;

  if (status) {
    paramIndex++;
    sql += ` AND jp.status = $${paramIndex}`;
    params.push(status);
  }
  if (branch) {
    paramIndex++;
    sql += ` AND ($${paramIndex} = ANY(jp.allowed_branches) OR jp.allowed_branches = '{}')`;
    params.push(branch);
  }
  if (cgpa) {
    paramIndex++;
    sql += ` AND jp.min_cgpa <= $${paramIndex}`;
    params.push(parseFloat(cgpa));
  }
  if (keyword) {
    paramIndex++;
    sql += ` AND (jp.title ILIKE $${paramIndex} OR jp.description ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex})`;
    params.push(`%${keyword}%`);
  }

  // Count
  const countResult = await db.query(
    sql.replace(/SELECT jp\.\*.*FROM/, 'SELECT COUNT(*) FROM').replace(/ORDER BY.*$/, ''),
    params
  );
  const total = parseInt(countResult.rows[0].count);

  sql += ' ORDER BY jp.created_at DESC';
  paramIndex++;
  sql += ` LIMIT $${paramIndex}`;
  params.push(limit);
  paramIndex++;
  sql += ` OFFSET $${paramIndex}`;
  params.push((page - 1) * limit);

  const result = await db.query(sql, params);

  res.json({
    jobs: result.rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

/**
 * GET /api/jobs/:id — single job detail
 */
async function getById(req, res) {
  const result = await db.query(
    `SELECT jp.*, c.name as company_name, c.sector as company_sector, 
       c.logo_url, c.website as company_website, c.description as company_description,
       (SELECT COUNT(*) FROM applications a WHERE a.job_id = jp.id) as applicant_count
     FROM job_postings jp
     JOIN companies c ON jp.company_id = c.id
     WHERE jp.id = $1`,
    [req.params.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Job posting not found.' });
  }

  res.json({ job: result.rows[0] });
}

/**
 * POST /api/jobs — create posting (company/admin only)
 */
async function create(req, res) {
  const {
    company_id, title, description, location, job_type,
    package_min, package_max, required_skills, min_cgpa,
    max_backlogs, allowed_branches, allowed_years, deadline, status,
  } = req.body;

  // If company user, get their company_id
  let compId = company_id;
  if (req.user.role === 'company' && !compId) {
    const comp = await db.query('SELECT id FROM companies WHERE user_id = $1', [req.user.id]);
    if (comp.rows.length > 0) compId = comp.rows[0].id;
  }

  const result = await db.query(
    `INSERT INTO job_postings 
     (company_id, title, description, location, job_type, package_min, package_max,
      required_skills, min_cgpa, max_backlogs, allowed_branches, allowed_years, deadline, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     RETURNING *`,
    [compId, title, description, location, job_type,
     package_min, package_max, required_skills || [],
     min_cgpa || 6.0, max_backlogs || 0,
     allowed_branches || [], allowed_years || [],
     deadline, status || 'upcoming']
  );

  res.status(201).json({ message: 'Job posting created', job: result.rows[0] });
}

/**
 * PUT /api/jobs/:id — update posting
 */
async function update(req, res) {
  const { id } = req.params;
  const fields = req.body;
  const allowedFields = [
    'title', 'description', 'location', 'job_type', 'package_min', 'package_max',
    'required_skills', 'min_cgpa', 'max_backlogs', 'allowed_branches',
    'allowed_years', 'deadline', 'status',
  ];

  const updates = [];
  const params = [];
  let paramIndex = 0;

  for (const [key, value] of Object.entries(fields)) {
    if (allowedFields.includes(key)) {
      paramIndex++;
      updates.push(`${key} = $${paramIndex}`);
      params.push(value);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid fields to update.' });
  }

  paramIndex++;
  params.push(id);
  const result = await db.query(
    `UPDATE job_postings SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    params
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Job posting not found.' });
  }

  res.json({ message: 'Job updated', job: result.rows[0] });
}

/**
 * DELETE /api/jobs/:id — soft delete (set status to 'closed')
 */
async function remove(req, res) {
  const result = await db.query(
    `UPDATE job_postings SET status = 'closed' WHERE id = $1 RETURNING *`,
    [req.params.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Job posting not found.' });
  }

  res.json({ message: 'Job posting closed', job: result.rows[0] });
}

/**
 * GET /api/jobs/:id/eligible-students — students who meet all criteria
 */
async function getEligibleStudents(req, res) {
  const jobResult = await db.query('SELECT * FROM job_postings WHERE id = $1', [req.params.id]);
  if (jobResult.rows.length === 0) {
    return res.status(404).json({ error: 'Job posting not found.' });
  }
  const job = jobResult.rows[0];

  const studentsResult = await db.query(
    `SELECT * FROM students WHERE placement_status != 'placed' ORDER BY cgpa DESC`
  );

  const eligible = studentsResult.rows
    .map(student => {
      const result = checkEligibility(student, job);
      return { ...student, eligibility: result };
    })
    .filter(s => s.eligibility.eligible);

  res.json({ eligibleCount: eligible.length, students: eligible });
}

/**
 * GET /api/jobs/predictions — drive timeline predictions
 */
async function predictions(req, res) {
  const data = await getPredictions();
  res.json({ predictions: data });
}

module.exports = { getAll, getById, create, update, remove, getEligibleStudents, predictions };
