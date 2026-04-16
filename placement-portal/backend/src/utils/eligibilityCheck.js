/**
 * Eligibility check utility.
 * Checks whether a student meets all criteria for a specific job posting.
 * Used both in backend (before inserting application) and exposed to frontend.
 */

/**
 * @param {Object} student - Student record from DB
 * @param {Object} job - Job posting record from DB
 * @returns {{ eligible: boolean, checks: Array<{ label, required, actual, pass }> }}
 */
function checkEligibility(student, job) {
  const checks = [
    {
      label: 'CGPA requirement',
      required: `Min ${job.min_cgpa}`,
      actual: parseFloat(student.cgpa),
      pass: parseFloat(student.cgpa) >= parseFloat(job.min_cgpa),
    },
    {
      label: 'Backlog policy',
      required: `Max ${job.max_backlogs}`,
      actual: student.backlog_count,
      pass: student.backlog_count <= job.max_backlogs,
    },
    {
      label: 'Branch eligible',
      required: (job.allowed_branches || []).join(', ') || 'All branches',
      actual: student.branch,
      pass: !job.allowed_branches || job.allowed_branches.length === 0 ||
            job.allowed_branches.includes(student.branch),
    },
    {
      label: 'Year of study',
      required: (job.allowed_years || []).join(', ') || 'All years',
      actual: student.year,
      pass: !job.allowed_years || job.allowed_years.length === 0 ||
            job.allowed_years.includes(student.year),
    },
    {
      label: 'Placement status',
      required: 'Not already placed',
      actual: student.placement_status,
      pass: student.placement_status !== 'placed',
    },
  ];

  const eligible = checks.every(c => c.pass);
  return { eligible, checks };
}

module.exports = { checkEligibility };
