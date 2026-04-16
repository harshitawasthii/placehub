/**
 * Application Controller — apply, list, status updates, feedback.
 */
const db = require('../config/db');
const { checkEligibility } = require('../utils/eligibilityCheck');

/**
 * POST /api/applications — student applies to a job
 */
async function apply(req, res) {
  const { student_id, job_id } = req.body;

  // Fetch student and job
  const studentResult = await db.query('SELECT * FROM students WHERE id = $1', [student_id]);
  if (studentResult.rows.length === 0) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  const jobResult = await db.query('SELECT * FROM job_postings WHERE id = $1', [job_id]);
  if (jobResult.rows.length === 0) {
    return res.status(404).json({ error: 'Job posting not found.' });
  }

  // Check eligibility
  const eligibility = checkEligibility(studentResult.rows[0], jobResult.rows[0]);
  if (!eligibility.eligible) {
    return res.status(400).json({
      error: 'Student does not meet eligibility criteria.',
      checks: eligibility.checks,
    });
  }

  // Check if job is still open
  if (!['live', 'upcoming'].includes(jobResult.rows[0].status)) {
    return res.status(400).json({ error: 'This job is no longer accepting applications.' });
  }

  // Insert application (UNIQUE constraint will prevent duplicates)
  const result = await db.query(
    'INSERT INTO applications (student_id, job_id) VALUES ($1, $2) RETURNING *',
    [student_id, job_id]
  );

  // Create notification for student
  const job = jobResult.rows[0];
  const company = await db.query('SELECT name FROM companies WHERE id = $1', [job.company_id]);
  const companyName = company.rows[0]?.name || 'Unknown Company';

  await db.query(
    `INSERT INTO notifications (user_id, title, message, type)
     SELECT user_id, $2, $3, 'success'
     FROM students WHERE id = $1`,
    [student_id, 'Application Submitted', `Your application for "${job.title}" at ${companyName} has been submitted.`]
  );

  res.status(201).json({ message: 'Application submitted', application: result.rows[0] });
}

/**
 * GET /api/applications/student/:studentId — all applications by a student
 */
async function getByStudent(req, res) {
  const result = await db.query(
    `SELECT a.*, jp.title as job_title, jp.location, jp.job_type, jp.package_min, jp.package_max,
       c.name as company_name, c.logo_url
     FROM applications a
     JOIN job_postings jp ON a.job_id = jp.id
     JOIN companies c ON jp.company_id = c.id
     WHERE a.student_id = $1
     ORDER BY a.applied_at DESC`,
    [req.params.studentId]
  );

  res.json({ applications: result.rows });
}

/**
 * GET /api/applications/job/:jobId — all applicants for a job
 */
async function getByJob(req, res) {
  const result = await db.query(
    `SELECT a.*, s.full_name, s.roll_no, s.branch, s.year, s.cgpa,
       s.skills, s.readiness_score, s.backlog_count, s.resume_url
     FROM applications a
     JOIN students s ON a.student_id = s.id
     WHERE a.job_id = $1
     ORDER BY a.applied_at DESC`,
    [req.params.jobId]
  );

  res.json({ applications: result.rows });
}

/**
 * PUT /api/applications/:id/status — update application status
 */
async function updateStatus(req, res) {
  const { id } = req.params;
  const { status, interview_date } = req.body;

  let sql = 'UPDATE applications SET status = $1';
  const params = [status];

  if (interview_date) {
    sql += ', interview_date = $2';
    params.push(interview_date);
  }

  params.push(id);
  sql += ` WHERE id = $${params.length} RETURNING *`;

  const result = await db.query(sql, params);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const app = result.rows[0];

  // Create notification for student about status change
  const statusMessages = {
    'shortlisted': 'Congratulations! You have been shortlisted.',
    'interview_scheduled': `Your interview has been scheduled${interview_date ? ' for ' + new Date(interview_date).toLocaleDateString() : ''}.`,
    'selected': '🎉 Congratulations! You have been selected!',
    'rejected': 'We regret to inform you that your application was not selected.',
    'offer_accepted': 'Your offer acceptance has been recorded.',
    'offer_declined': 'Your offer decline has been recorded.',
  };

  if (statusMessages[status]) {
    const job = await db.query(
      `SELECT jp.title, c.name FROM job_postings jp JOIN companies c ON jp.company_id = c.id WHERE jp.id = $1`,
      [app.job_id]
    );
    const jobTitle = job.rows[0]?.title || 'Unknown Job';
    const companyName = job.rows[0]?.name || 'Unknown Company';

    await db.query(
      `INSERT INTO notifications (user_id, title, message, type)
       SELECT user_id, $2, $3, $4
       FROM students WHERE id = $1`,
      [
        app.student_id,
        `Application Update: ${jobTitle}`,
        `${statusMessages[status]} — ${companyName}`,
        status === 'selected' ? 'success' : status === 'rejected' ? 'warning' : 'info',
      ]
    );
  }

  // If selected, create placement record
  if (status === 'selected') {
    const jobData = await db.query('SELECT * FROM job_postings WHERE id = $1', [app.job_id]);
    if (jobData.rows.length > 0) {
      const job = jobData.rows[0];
      await db.query(
        `INSERT INTO placements (student_id, job_id, company_id, final_package, offer_date)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT DO NOTHING`,
        [app.student_id, app.job_id, job.company_id, job.package_max]
      );
      // Update student placement status
      await db.query(
        `UPDATE students SET placement_status = 'placed', updated_at = NOW() WHERE id = $1`,
        [app.student_id]
      );
    }
  }

  res.json({ message: 'Status updated', application: result.rows[0] });
}

/**
 * POST /api/applications/:id/feedback — submit feedback
 */
async function submitFeedback(req, res) {
  const { id } = req.params;
  const { feedback, type } = req.body; // type: 'student' or 'company'

  const field = type === 'company' ? 'feedback_company' : 'feedback_student';
  const result = await db.query(
    `UPDATE applications SET ${field} = $1 WHERE id = $2 RETURNING *`,
    [feedback, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  res.json({ message: 'Feedback submitted', application: result.rows[0] });
}

module.exports = { apply, getByStudent, getByJob, updateStatus, submitFeedback };
