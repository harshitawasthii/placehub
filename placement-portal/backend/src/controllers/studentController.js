/**
 * Student Controller — CRUD, resume upload, matching, readiness, skill gaps.
 */
const db = require('../config/db');
const { paginate } = require('../utils/helpers');
const { calculateReadiness, updateReadinessScore } = require('../services/readinessService');
const { getTopMatches } = require('../services/matchingService');
const { analyzeSkillGaps } = require('../services/skillGapService');

/**
 * GET /api/students — paginated list with filters
 */
async function getAll(req, res) {
  const { page, limit } = paginate(req.query.page, req.query.limit);
  const { branch, status, cgpa_min, cgpa_max, search } = req.query;

  let sql = 'SELECT * FROM students WHERE 1=1';
  const params = [];
  let paramIndex = 0;

  if (branch) {
    paramIndex++;
    sql += ` AND branch = $${paramIndex}`;
    params.push(branch);
  }
  if (status) {
    paramIndex++;
    sql += ` AND placement_status = $${paramIndex}`;
    params.push(status);
  }
  if (cgpa_min) {
    paramIndex++;
    sql += ` AND cgpa >= $${paramIndex}`;
    params.push(parseFloat(cgpa_min));
  }
  if (cgpa_max) {
    paramIndex++;
    sql += ` AND cgpa <= $${paramIndex}`;
    params.push(parseFloat(cgpa_max));
  }
  if (search) {
    paramIndex++;
    sql += ` AND (full_name ILIKE $${paramIndex} OR roll_no ILIKE $${paramIndex})`;
    params.push(`%${search}%`);
  }

  // Get total count
  const countResult = await db.query(
    sql.replace('SELECT *', 'SELECT COUNT(*)'),
    params
  );
  const total = parseInt(countResult.rows[0].count);

  // Add pagination
  paramIndex++;
  sql += ` ORDER BY created_at DESC LIMIT $${paramIndex}`;
  params.push(limit);
  paramIndex++;
  sql += ` OFFSET $${paramIndex}`;
  params.push((page - 1) * limit);

  const result = await db.query(sql, params);

  res.json({
    students: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

/**
 * GET /api/students/:id — full profile
 */
async function getById(req, res) {
  const result = await db.query(
    `SELECT s.*, u.email
     FROM students s
     JOIN users u ON s.user_id = u.id
     WHERE s.id = $1`,
    [req.params.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  // Get placement history
  const placements = await db.query(
    `SELECT p.*, c.name as company_name, jp.title as job_title
     FROM placements p
     LEFT JOIN companies c ON p.company_id = c.id
     LEFT JOIN job_postings jp ON p.job_id = jp.id
     WHERE p.student_id = $1`,
    [req.params.id]
  );

  res.json({
    ...result.rows[0],
    placements: placements.rows,
  });
}

/**
 * PUT /api/students/:id — update profile
 */
async function update(req, res) {
  const { id } = req.params;
  const fields = req.body;

  // Build dynamic update query
  const allowedFields = [
    'full_name', 'branch', 'year', 'cgpa', 'backlog_count',
    'phone', 'linkedin_url', 'skills', 'internship_count',
    'contest_rank', 'mock_tests_taken', 'placement_status',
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

  // Add updated_at
  paramIndex++;
  updates.push(`updated_at = $${paramIndex}`);
  params.push(new Date());

  paramIndex++;
  params.push(id);

  const result = await db.query(
    `UPDATE students SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
    params
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  // Recalculate readiness score after profile update
  await updateReadinessScore(id);

  // Re-fetch to get updated score
  const updated = await db.query('SELECT * FROM students WHERE id = $1', [id]);

  res.json({ message: 'Profile updated', student: updated.rows[0] });
}

/**
 * POST /api/students/:id/resume — upload resume
 */
async function uploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  const { id } = req.params;
  const resumeUrl = `/uploads/${req.file.filename}`;

  // Try to extract skills from PDF
  let extractedSkills = [];
  try {
    const pdfParse = require('pdf-parse');
    const fs = require('fs');
    const pdfBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const text = pdfData.text.toLowerCase();

    // Common tech skills to look for in resume
    const commonSkills = [
      'javascript', 'python', 'java', 'c++', 'c#', 'react', 'angular', 'vue',
      'node.js', 'express', 'django', 'flask', 'spring', 'sql', 'mongodb',
      'postgresql', 'mysql', 'redis', 'docker', 'kubernetes', 'aws', 'azure',
      'gcp', 'git', 'linux', 'html', 'css', 'typescript', 'graphql',
      'machine learning', 'deep learning', 'data structures', 'algorithms',
      'rest api', 'ci/cd', 'devops', 'agile', 'scrum', 'golang', 'rust',
      'flutter', 'react native', 'swift', 'kotlin',
    ];

    extractedSkills = commonSkills.filter(skill => text.includes(skill));
  } catch (err) {
    console.log('PDF parsing failed, continuing without skill extraction:', err.message);
  }

  // Update student record
  const updateFields = {
    resume_url: resumeUrl,
    resume_complete: true,
  };

  let sql = 'UPDATE students SET resume_url = $1, resume_complete = true, updated_at = NOW()';
  const params = [resumeUrl];

  if (extractedSkills.length > 0) {
    // Merge with existing skills
    const existing = await db.query('SELECT skills FROM students WHERE id = $1', [id]);
    const currentSkills = (existing.rows[0]?.skills || []).map(s => s.toLowerCase());
    const merged = [...new Set([...currentSkills, ...extractedSkills])];
    sql += ', skills = $2';
    params.push(merged);
  }

  params.push(id);
  sql += ` WHERE id = $${params.length} RETURNING *`;

  const result = await db.query(sql, params);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  // Recalculate readiness score
  await updateReadinessScore(id);

  res.json({
    message: 'Resume uploaded successfully',
    extractedSkills,
    student: result.rows[0],
  });
}

/**
 * GET /api/students/:id/matches — top job matches
 */
async function getMatches(req, res) {
  const matches = await getTopMatches(req.params.id);
  res.json({ matches });
}

/**
 * GET /api/students/:id/readiness — readiness score breakdown
 */
async function getReadiness(req, res) {
  const result = await db.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  const readiness = calculateReadiness(result.rows[0]);
  res.json(readiness);
}

/**
 * GET /api/students/:id/skill-gaps — missing skills analysis
 */
async function getSkillGaps(req, res) {
  const gaps = await analyzeSkillGaps(req.params.id);
  res.json(gaps);
}

module.exports = { getAll, getById, update, uploadResume, getMatches, getReadiness, getSkillGaps };
