/**
 * Skill Gap Analyzer Service.
 * Identifies missing skills a student should learn,
 * based on demand across open job postings they're eligible for.
 */
const db = require('../config/db');

// Hardcoded map of skill → free learning resource
const SKILL_RESOURCES = {
  'javascript': 'https://javascript.info/',
  'python': 'https://www.learnpython.org/',
  'java': 'https://www.learnjavaonline.org/',
  'react': 'https://react.dev/learn',
  'node.js': 'https://nodejs.org/en/learn',
  'nodejs': 'https://nodejs.org/en/learn',
  'sql': 'https://sqlbolt.com/',
  'mongodb': 'https://university.mongodb.com/',
  'typescript': 'https://www.typescriptlang.org/docs/handbook/',
  'docker': 'https://docs.docker.com/get-started/',
  'git': 'https://learngitbranching.js.org/',
  'aws': 'https://aws.amazon.com/training/digital/',
  'machine learning': 'https://www.coursera.org/learn/machine-learning',
  'ml': 'https://www.coursera.org/learn/machine-learning',
  'data structures': 'https://www.geeksforgeeks.org/data-structures/',
  'dsa': 'https://www.geeksforgeeks.org/data-structures/',
  'c++': 'https://www.learncpp.com/',
  'cpp': 'https://www.learncpp.com/',
  'html': 'https://developer.mozilla.org/en-US/docs/Learn/HTML',
  'css': 'https://developer.mozilla.org/en-US/docs/Learn/CSS',
  'express': 'https://expressjs.com/en/starter/installing.html',
  'redis': 'https://redis.io/docs/getting-started/',
  'kubernetes': 'https://kubernetes.io/docs/tutorials/',
  'graphql': 'https://graphql.org/learn/',
  'rest api': 'https://restfulapi.net/',
  'spring boot': 'https://spring.io/guides',
  'angular': 'https://angular.io/tutorial',
  'vue': 'https://vuejs.org/tutorial/',
  'flutter': 'https://flutter.dev/docs/get-started/codelab',
  'django': 'https://docs.djangoproject.com/en/stable/intro/tutorial01/',
  'golang': 'https://go.dev/tour/welcome/1',
  'rust': 'https://doc.rust-lang.org/book/',
  'linux': 'https://linuxjourney.com/',
  'ci/cd': 'https://docs.github.com/en/actions/quickstart',
  'system design': 'https://github.com/donnemartin/system-design-primer',
};

/**
 * Analyze skill gaps for a student.
 * Returns the top 8 missing skills with demand count and learning resources.
 */
async function analyzeSkillGaps(studentId) {
  // Fetch student
  const studentResult = await db.query('SELECT * FROM students WHERE id = $1', [studentId]);
  if (studentResult.rows.length === 0) {
    throw Object.assign(new Error('Student not found'), { statusCode: 404 });
  }
  const student = studentResult.rows[0];
  const studentSkills = (student.skills || []).map(s => s.toLowerCase());

  // Get all open jobs the student is eligible for but hasn't applied to
  const jobsResult = await db.query(`
    SELECT jp.required_skills, jp.title, c.name as company_name
    FROM job_postings jp
    JOIN companies c ON jp.company_id = c.id
    WHERE jp.status IN ('live', 'upcoming')
      AND (jp.min_cgpa <= $1 OR jp.min_cgpa IS NULL)
      AND (jp.max_backlogs >= $2 OR jp.max_backlogs IS NULL)
      AND (jp.allowed_branches = '{}' OR $3 = ANY(jp.allowed_branches))
      AND jp.id NOT IN (
        SELECT job_id FROM applications WHERE student_id = $4
      )
  `, [student.cgpa, student.backlog_count, student.branch, studentId]);

  // Count frequency of each required skill across all eligible jobs
  const skillDemand = {};
  for (const job of jobsResult.rows) {
    const skills = job.required_skills || [];
    for (const skill of skills) {
      const lower = skill.toLowerCase();
      if (!studentSkills.includes(lower)) {
        if (!skillDemand[lower]) {
          skillDemand[lower] = { count: 0, jobs: [] };
        }
        skillDemand[lower].count++;
        skillDemand[lower].jobs.push(`${job.title} at ${job.company_name}`);
      }
    }
  }

  // Sort by demand and return top 8
  const gaps = Object.entries(skillDemand)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([skill, data]) => ({
      skill: skill.charAt(0).toUpperCase() + skill.slice(1),
      demandCount: data.count,
      sampleJobs: data.jobs.slice(0, 3),
      resource: SKILL_RESOURCES[skill] || `https://www.google.com/search?q=learn+${encodeURIComponent(skill)}`,
    }));

  return {
    studentSkills: student.skills || [],
    totalEligibleJobs: jobsResult.rows.length,
    gaps,
  };
}

module.exports = { analyzeSkillGaps };
