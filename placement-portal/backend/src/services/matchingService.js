/**
 * Smart Job Matching Service.
 * Scores and ranks open jobs for a given student using hard eligibility gates
 * and soft scoring (skill overlap, CGPA margin, deadline urgency).
 */
const db = require('../config/db');
const { intersection, daysBetween } = require('../utils/helpers');

/**
 * Score a single job for a given student.
 * Returns 0 if the student fails any hard eligibility gate.
 */
function scoreJob(student, job) {
  // Hard eligibility gates
  if (parseFloat(student.cgpa) < parseFloat(job.min_cgpa)) return { score: 0, reason: 'CGPA below minimum' };
  if (student.backlog_count > job.max_backlogs) return { score: 0, reason: 'Too many backlogs' };
  if (job.allowed_branches && job.allowed_branches.length > 0 &&
      !job.allowed_branches.includes(student.branch)) {
    return { score: 0, reason: 'Branch not eligible' };
  }
  if (job.allowed_years && job.allowed_years.length > 0 &&
      !job.allowed_years.includes(student.year)) {
    return { score: 0, reason: 'Year not eligible' };
  }

  // Soft scoring (0-100)
  const studentSkills = (student.skills || []).map(s => s.toLowerCase());
  const jobSkills = (job.required_skills || []).map(s => s.toLowerCase());
  const matchedSkills = intersection(studentSkills, jobSkills);
  const missingSkills = jobSkills.filter(s => !studentSkills.includes(s));

  const skillScore = jobSkills.length > 0
    ? (matchedSkills.length / jobSkills.length) * 50
    : 25; // If no skills required, give partial credit

  const cgpaMargin = parseFloat(student.cgpa) - parseFloat(job.min_cgpa);
  const cgpaScore = Math.min(cgpaMargin / 4, 1) * 30;

  const deadlineDays = job.deadline
    ? daysBetween(new Date(), new Date(job.deadline))
    : 30; // Default if no deadline
  const urgencyScore = deadlineDays < 7 ? 20 : deadlineDays < 14 ? 10 : 5;

  const totalScore = Math.round(skillScore + cgpaScore + urgencyScore);

  return {
    score: totalScore,
    matchedSkills: matchedSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
    missingSkills: missingSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
    skillMatchPercent: jobSkills.length > 0
      ? Math.round((matchedSkills.length / jobSkills.length) * 100)
      : 100,
  };
}

/**
 * Get top 10 matched jobs for a student.
 */
async function getTopMatches(studentId) {
  // Fetch student
  const studentResult = await db.query('SELECT * FROM students WHERE id = $1', [studentId]);
  if (studentResult.rows.length === 0) {
    throw Object.assign(new Error('Student not found'), { statusCode: 404 });
  }
  const student = studentResult.rows[0];

  // Fetch all open/live jobs
  const jobsResult = await db.query(`
    SELECT jp.*, c.name as company_name, c.sector as company_sector, c.logo_url
    FROM job_postings jp
    JOIN companies c ON jp.company_id = c.id
    WHERE jp.status IN ('live', 'upcoming')
    ORDER BY jp.created_at DESC
  `);

  // Score each job
  const scoredJobs = jobsResult.rows
    .map(job => {
      const result = scoreJob(student, job);
      return { ...job, ...result };
    })
    .filter(j => j.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return scoredJobs;
}

module.exports = { scoreJob, getTopMatches };
