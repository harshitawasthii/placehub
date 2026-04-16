/**
 * Placement Readiness Score Service.
 * Calculates a score out of 100 for each student based on their profile completeness,
 * academic performance, skills, and extracurricular achievements.
 */
const db = require('../config/db');

/**
 * Calculate readiness score breakdown for a student.
 * @param {Object} student - Student record from DB
 * @returns {{ total: number, breakdown: Object }}
 */
function calculateReadiness(student) {
  const cgpa = parseFloat(student.cgpa) || 0;
  const skillsCount = (student.skills || []).length;
  const internships = student.internship_count || 0;
  const contestRank = student.contest_rank || Infinity;
  const mockTests = student.mock_tests_taken || 0;
  const resumeComplete = student.resume_complete || false;
  const backlogs = student.backlog_count || 0;

  // Calculate each component
  const cgpaScore = Math.min(cgpa / 10, 1) * 25;
  const skillsScore = Math.min(skillsCount / 8, 1) * 20;
  const internshipScore = Math.min(internships / 2, 1) * 15;

  let contestScore = 0;
  if (contestRank <= 1000) contestScore = 15;
  else if (contestRank <= 5000) contestScore = 10;
  else if (contestRank <= 10000) contestScore = 5;

  const mockTestScore = Math.min(mockTests / 5, 1) * 10;
  const resumeScore = resumeComplete ? 10 : 0;
  const backlogPenalty = backlogs * 5;

  const total = Math.max(0, Math.round(
    cgpaScore + skillsScore + internshipScore +
    contestScore + mockTestScore + resumeScore - backlogPenalty
  ));

  const breakdown = {
    cgpa: {
      score: Math.round(cgpaScore * 10) / 10,
      max: 25,
      suggestion: cgpa < 7 ? 'Focus on improving your CGPA above 7.0 for more opportunities.' : 'Great CGPA! Keep it up.',
    },
    skills: {
      score: Math.round(skillsScore * 10) / 10,
      max: 20,
      suggestion: skillsCount < 5 ? 'Add more technical skills — aim for at least 8 skills.' : 'Good skill set!',
    },
    internships: {
      score: Math.round(internshipScore * 10) / 10,
      max: 15,
      suggestion: internships === 0 ? 'Complete at least 1-2 internships to boost your profile.' : 'Solid internship experience.',
    },
    contests: {
      score: contestScore,
      max: 15,
      suggestion: contestRank > 10000 || contestRank === Infinity
        ? 'Participate in coding contests and aim for top 5000 rank.'
        : 'Good contest performance!',
    },
    mockTests: {
      score: Math.round(mockTestScore * 10) / 10,
      max: 10,
      suggestion: mockTests < 3 ? 'Take more mock aptitude tests — aim for at least 5.' : 'Well prepared with mock tests.',
    },
    resume: {
      score: resumeScore,
      max: 10,
      suggestion: !resumeComplete ? 'Upload a complete resume to earn these points.' : 'Resume uploaded.',
    },
    backlogs: {
      penalty: backlogPenalty,
      suggestion: backlogs > 0 ? `Clear your ${backlogs} backlog(s) to remove the -${backlogPenalty} penalty.` : 'No backlogs.',
    },
  };

  return { total, breakdown };
}

/**
 * Update the readiness score in the database for a student.
 * Should be called whenever a student profile is updated.
 */
async function updateReadinessScore(studentId) {
  const result = await db.query('SELECT * FROM students WHERE id = $1', [studentId]);
  if (result.rows.length === 0) return null;

  const student = result.rows[0];
  const { total } = calculateReadiness(student);

  await db.query(
    'UPDATE students SET readiness_score = $1, updated_at = NOW() WHERE id = $2',
    [total, studentId]
  );

  return total;
}

module.exports = { calculateReadiness, updateReadinessScore };
