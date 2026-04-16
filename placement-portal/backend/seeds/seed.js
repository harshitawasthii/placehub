/**
 * Seed script — populates the database with realistic test data.
 * Run with: node seeds/seed.js
 */
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Clear existing data in reverse dependency order
    await client.query('DELETE FROM refresh_tokens');
    await client.query('DELETE FROM notifications');
    await client.query('DELETE FROM drive_history');
    await client.query('DELETE FROM alumni');
    await client.query('DELETE FROM placements');
    await client.query('DELETE FROM applications');
    await client.query('DELETE FROM job_postings');
    await client.query('DELETE FROM companies');
    await client.query('DELETE FROM students');
    await client.query('DELETE FROM users');

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    // ─── 1. Admin User ─────────────────────────────────────
    const admin = await client.query(
      `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin') RETURNING id`,
      ['admin@placement.edu', hash]
    );
    const adminId = admin.rows[0].id;
    console.log('✓ Admin user created');

    // ─── 2. Company Users & Profiles ────────────────────────
    const companyData = [
      { email: 'hr@google.com', name: 'Google', website: 'https://google.com', sector: 'technology', desc: 'Leading technology company specializing in internet services, AI, and cloud computing.' },
      { email: 'hr@microsoft.com', name: 'Microsoft', website: 'https://microsoft.com', sector: 'technology', desc: 'Global technology corporation developing software, hardware, and cloud services.' },
      { email: 'hr@amazon.com', name: 'Amazon', website: 'https://amazon.com', sector: 'e-commerce', desc: 'Multinational technology company focused on e-commerce, cloud, and AI.' },
      { email: 'hr@infosys.com', name: 'Infosys', website: 'https://infosys.com', sector: 'it services', desc: 'Global leader in IT consulting and services.' },
      { email: 'hr@razorpay.com', name: 'Razorpay', website: 'https://razorpay.com', sector: 'fintech', desc: 'Indian fintech company offering payment solutions for businesses.' },
    ];

    const companyIds = [];
    const companyUserIds = [];
    for (const c of companyData) {
      const user = await client.query(
        `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'company') RETURNING id`,
        [c.email, hash]
      );
      companyUserIds.push(user.rows[0].id);
      const comp = await client.query(
        `INSERT INTO companies (user_id, name, website, sector, description) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [user.rows[0].id, c.name, c.website, c.sector, c.desc]
      );
      companyIds.push(comp.rows[0].id);
    }
    console.log('✓ 5 company users created');

    // ─── 3. Student Users & Profiles ────────────────────────
    const branches = ['CSE', 'ECE', 'ME', 'EE', 'CE', 'IT'];
    const skillSets = [
      ['JavaScript', 'React', 'Node.js', 'MongoDB', 'HTML', 'CSS', 'Git', 'Express'],
      ['Python', 'Django', 'Machine Learning', 'SQL', 'Data Structures', 'NumPy'],
      ['Java', 'Spring Boot', 'SQL', 'REST API', 'Docker', 'Git', 'AWS'],
      ['C++', 'Data Structures', 'Algorithms', 'Linux', 'Git', 'System Design'],
      ['Python', 'React', 'Node.js', 'SQL', 'Redis', 'Docker', 'Kubernetes'],
      ['JavaScript', 'TypeScript', 'Angular', 'Node.js', 'MongoDB', 'CI/CD'],
      ['Java', 'Python', 'SQL', 'Machine Learning', 'Deep Learning'],
      ['React', 'Vue', 'Node.js', 'GraphQL', 'TypeScript', 'Git'],
      ['C++', 'Python', 'Data Structures', 'Algorithms', 'DSA'],
      ['JavaScript', 'React', 'Express', 'PostgreSQL', 'HTML', 'CSS'],
    ];

    const names = [
      'Aarav Sharma', 'Priya Patel', 'Rohan Gupta', 'Sneha Reddy', 'Vikram Singh',
      'Ananya Nair', 'Karthik Kumar', 'Divya Joshi', 'Arjun Mehta', 'Neha Kapoor',
      'Rahul Verma', 'Pooja Iyer', 'Aditya Rao', 'Kavya Mishra', 'Siddharth Das',
      'Meera Bhatt', 'Akash Tiwari', 'Riya Saxena', 'Pranav Desai', 'Ishita Malik',
      'Harsh Agarwal', 'Swati Choudhury', 'Nikhil Pandey', 'Tanvi Shah', 'Varun Bose',
      'Shruti Jain', 'Manish Yadav', 'Anjali Pillai', 'Deepak Sinha', 'Nandini Rathi',
    ];

    const studentIds = [];
    const studentUserIds = [];
    for (let i = 0; i < 30; i++) {
      const user = await client.query(
        `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'student') RETURNING id`,
        [`student${i + 1}@college.edu`, hash]
      );
      studentUserIds.push(user.rows[0].id);

      const cgpa = (5.5 + Math.random() * 4.5).toFixed(2); // 5.50 to 10.00
      const branch = branches[i % 6];
      const skills = skillSets[i % skillSets.length];
      const internships = Math.floor(Math.random() * 4);
      const contestRank = Math.random() > 0.3 ? Math.floor(Math.random() * 15000) + 100 : null;
      const mockTests = Math.floor(Math.random() * 8);
      const backlogs = Math.random() > 0.8 ? Math.floor(Math.random() * 3) + 1 : 0;
      const placed = i < 8 ? 'placed' : (Math.random() > 0.9 ? 'not_eligible' : 'eligible');

      const student = await client.query(
        `INSERT INTO students (user_id, roll_no, full_name, branch, year, cgpa, backlog_count, phone, skills, internship_count, contest_rank, mock_tests_taken, resume_complete, placement_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
        [
          user.rows[0].id, `2024${branch}${String(i + 1).padStart(3, '0')}`,
          names[i], branch, 4, cgpa, backlogs,
          `+91${9000000000 + i}`, skills, internships, contestRank,
          mockTests, Math.random() > 0.3, placed,
        ]
      );
      studentIds.push(student.rows[0].id);
    }
    console.log('✓ 30 student users created');

    // ─── 4. Job Postings ────────────────────────────────────
    const jobsData = [
      { compIdx: 0, title: 'Software Engineer', desc: 'Build scalable web applications and services.', loc: 'Bangalore', type: 'full_time', pMin: 25, pMax: 35, skills: ['JavaScript', 'React', 'Node.js', 'SQL'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE'], years: [4], status: 'live', days: 20 },
      { compIdx: 0, title: 'ML Engineer Intern', desc: 'Work on cutting-edge ML models.', loc: 'Hyderabad', type: 'internship', pMin: 1.5, pMax: 2.0, skills: ['Python', 'Machine Learning', 'Deep Learning'], cgpa: 8.0, backlogs: 0, branches: ['CSE', 'IT'], years: [3, 4], status: 'live', days: 12 },
      { compIdx: 1, title: 'Full Stack Developer', desc: 'Build enterprise web applications.', loc: 'Hyderabad', type: 'full_time', pMin: 18, pMax: 28, skills: ['JavaScript', 'React', 'Node.js', 'SQL', 'TypeScript'], cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT', 'ECE'], years: [4], status: 'live', days: 15 },
      { compIdx: 1, title: 'Cloud Engineer', desc: 'Azure cloud infrastructure.', loc: 'Pune', type: 'full_time', pMin: 20, pMax: 30, skills: ['Docker', 'Kubernetes', 'AWS', 'Linux'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE'], years: [4], status: 'upcoming', days: 30 },
      { compIdx: 2, title: 'SDE-1', desc: 'Software development at scale.', loc: 'Bangalore', type: 'full_time', pMin: 30, pMax: 44, skills: ['Java', 'Data Structures', 'Algorithms', 'System Design'], cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT'], years: [4], status: 'live', days: 10 },
      { compIdx: 2, title: 'Data Analyst Intern', desc: 'Analyze large-scale data.', loc: 'Chennai', type: 'internship', pMin: 1, pMax: 1.5, skills: ['Python', 'SQL', 'Data Structures'], cgpa: 6.5, backlogs: 1, branches: ['CSE', 'IT', 'ECE', 'EE'], years: [3, 4], status: 'live', days: 7 },
      { compIdx: 3, title: 'Systems Engineer', desc: 'IT consulting and development.', loc: 'Pune', type: 'full_time', pMin: 3.6, pMax: 4.5, skills: ['Java', 'SQL', 'REST API'], cgpa: 6.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE', 'ME', 'EE', 'CE'], years: [4], status: 'live', days: 25 },
      { compIdx: 3, title: 'Senior Systems Engineer', desc: 'Lead development projects.', loc: 'Bangalore', type: 'full_time', pMin: 5, pMax: 7, skills: ['Java', 'Spring Boot', 'SQL', 'Docker'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE'], years: [4], status: 'upcoming', days: 35 },
      { compIdx: 4, title: 'Backend Developer', desc: 'Build payment infrastructure.', loc: 'Bangalore', type: 'full_time', pMin: 15, pMax: 22, skills: ['Node.js', 'Express', 'PostgreSQL', 'Redis'], cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT'], years: [4], status: 'live', days: 18 },
      { compIdx: 4, title: 'Frontend Engineer', desc: 'Build payment dashboard UI.', loc: 'Bangalore', type: 'full_time', pMin: 14, pMax: 20, skills: ['React', 'TypeScript', 'CSS', 'HTML'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT'], years: [4], status: 'live', days: 14 },
      { compIdx: 0, title: 'Site Reliability Engineer', desc: 'Maintain production systems.', loc: 'Mumbai', type: 'full_time', pMin: 28, pMax: 40, skills: ['Linux', 'Docker', 'Kubernetes', 'Python'], cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT', 'ECE'], years: [4], status: 'completed', days: -10 },
      { compIdx: 1, title: 'PM Intern', desc: 'Product management internship.', loc: 'Hyderabad', type: 'ppo', pMin: 1.5, pMax: 2.0, skills: ['SQL', 'Data Structures'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE', 'ME'], years: [3], status: 'closed', days: -5 },
      { compIdx: 2, title: 'DevOps Engineer', desc: 'CI/CD and infrastructure automation.', loc: 'Hyderabad', type: 'full_time', pMin: 22, pMax: 32, skills: ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Linux'], cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT'], years: [4], status: 'upcoming', days: 40 },
      { compIdx: 3, title: 'Digital Specialist Engineer', desc: 'Full stack digital solutions.', loc: 'Chennai', type: 'full_time', pMin: 4, pMax: 5.5, skills: ['Python', 'React', 'SQL'], cgpa: 6.0, backlogs: 1, branches: ['CSE', 'IT', 'ECE', 'ME', 'EE', 'CE'], years: [4], status: 'completed', days: -20 },
      { compIdx: 4, title: 'Security Engineer', desc: 'Build secure payment systems.', loc: 'Bangalore', type: 'full_time', pMin: 18, pMax: 25, skills: ['Node.js', 'Python', 'Linux', 'Docker'], cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT'], years: [4], status: 'upcoming', days: 25 },
    ];

    const jobIds = [];
    for (const j of jobsData) {
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + j.days);
      const job = await client.query(
        `INSERT INTO job_postings (company_id, title, description, location, job_type, package_min, package_max, required_skills, min_cgpa, max_backlogs, allowed_branches, allowed_years, deadline, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
        [companyIds[j.compIdx], j.title, j.desc, j.loc, j.type, j.pMin, j.pMax, j.skills, j.cgpa, j.backlogs, j.branches, j.years, deadline, j.status]
      );
      jobIds.push(job.rows[0].id);
    }
    console.log('✓ 15 job postings created');

    // ─── 5. Applications ────────────────────────────────────
    const appStatuses = ['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected', 'offer_accepted', 'offer_declined'];
    let appCount = 0;
    for (let i = 0; i < 50; i++) {
      const sIdx = i % 30;
      const jIdx = i % 15;
      try {
        const status = i < 8 ? 'selected' : appStatuses[Math.floor(Math.random() * appStatuses.length)];
        await client.query(
          `INSERT INTO applications (student_id, job_id, status) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          [studentIds[sIdx], jobIds[jIdx], status]
        );
        appCount++;
      } catch (e) {
        // Skip duplicates silently
      }
    }
    console.log(`✓ ${appCount} applications created`);

    // ─── 6. Placements (for placed students) ────────────────
    for (let i = 0; i < 8; i++) {
      const jIdx = i % jobIds.length;
      const compIdx = i % companyIds.length;
      const pkg = (3 + Math.random() * 40).toFixed(2);
      await client.query(
        `INSERT INTO placements (student_id, job_id, company_id, final_package, offer_date)
         VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
        [studentIds[i], jobIds[jIdx], companyIds[compIdx], pkg, new Date(2026, 0, 15 + i)]
      );
    }
    console.log('✓ 8 placement records created');

    // ─── 7. Alumni Records ──────────────────────────────────
    const alumniData = [
      { name: 'Amit Sharma', branch: 'CSE', year: 2023, company: 'Google', role: 'Software Engineer', city: 'Bangalore', pkg: 32 },
      { name: 'Priyanka Singh', branch: 'IT', year: 2023, company: 'Microsoft', role: 'SDE', city: 'Hyderabad', pkg: 28 },
      { name: 'Rajesh Kumar', branch: 'ECE', year: 2022, company: 'Amazon', role: 'SDE-1', city: 'Bangalore', pkg: 35 },
      { name: 'Sunita Devi', branch: 'CSE', year: 2022, company: 'Infosys', role: 'Systems Engineer', city: 'Pune', pkg: 4.5 },
      { name: 'Vikash Jha', branch: 'ME', year: 2022, company: 'Tata Motors', role: 'Product Engineer', city: 'Pune', pkg: 8 },
      { name: 'Anita Reddy', branch: 'CSE', year: 2021, company: 'Google', role: 'Senior SWE', city: 'Bangalore', pkg: 45 },
      { name: 'Deepak Patel', branch: 'IT', year: 2021, company: 'Razorpay', role: 'Backend Developer', city: 'Bangalore', pkg: 18 },
      { name: 'Kavita Nair', branch: 'ECE', year: 2023, company: 'Qualcomm', role: 'Firmware Engineer', city: 'Hyderabad', pkg: 15 },
      { name: 'Manoj Tiwari', branch: 'CSE', year: 2021, company: 'Flipkart', role: 'SDE-2', city: 'Bangalore', pkg: 22 },
      { name: 'Ritu Gupta', branch: 'EE', year: 2022, company: 'Siemens', role: 'Automation Engineer', city: 'Mumbai', pkg: 10 },
      { name: 'Sanjay Mishra', branch: 'CSE', year: 2023, company: 'Microsoft', role: 'Cloud Engineer', city: 'Noida', pkg: 25 },
      { name: 'Pooja Verma', branch: 'IT', year: 2022, company: 'TCS', role: 'Developer', city: 'Chennai', pkg: 3.8 },
      { name: 'Arjun Rao', branch: 'CSE', year: 2021, company: 'Amazon', role: 'SDE-2', city: 'Hyderabad', pkg: 40 },
      { name: 'Neha Saxena', branch: 'ME', year: 2023, company: 'Mahindra', role: 'Design Engineer', city: 'Mumbai', pkg: 7 },
      { name: 'Rohit Das', branch: 'CSE', year: 2022, company: 'Uber', role: 'Software Engineer', city: 'Bangalore', pkg: 30 },
      { name: 'Swapna Iyer', branch: 'ECE', year: 2021, company: 'Intel', role: 'VLSI Engineer', city: 'Bangalore', pkg: 20 },
      { name: 'Gaurav Pandey', branch: 'IT', year: 2023, company: 'Paytm', role: 'Full Stack Dev', city: 'Noida', pkg: 12 },
      { name: 'Bhavna Shah', branch: 'CSE', year: 2022, company: 'Adobe', role: 'MTS', city: 'Noida', pkg: 24 },
      { name: 'Tarun Bose', branch: 'CE', year: 2021, company: 'L&T', role: 'Site Engineer', city: 'Mumbai', pkg: 6 },
      { name: 'Lalitha Pillai', branch: 'CSE', year: 2023, company: 'Razorpay', role: 'Frontend Engineer', city: 'Bangalore', pkg: 16 },
    ];

    for (const a of alumniData) {
      await client.query(
        `INSERT INTO alumni (full_name, branch, graduation_year, company_name, role, city, package, submitted_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [a.name, a.branch, a.year, a.company, a.role, a.city, a.pkg, adminId]
      );
    }
    console.log('✓ 20 alumni records created');

    // ─── 8. Drive History (3 years × 8 companies) ───────────
    const driveCompanies = [
      { name: 'Google', months: [8, 9, 8], roles: ['SDE', 'ML Engineer'], pkgs: [32, 35, 38], selected: [5, 3, 4] },
      { name: 'Microsoft', months: [9, 9, 10], roles: ['SDE', 'Cloud Engineer'], pkgs: [25, 28, 30], selected: [8, 6, 7] },
      { name: 'Amazon', months: [7, 8, 7], roles: ['SDE-1', 'Data Engineer'], pkgs: [30, 35, 44], selected: [6, 8, 5] },
      { name: 'Infosys', months: [10, 11, 10], roles: ['Systems Engineer', 'Digital Specialist'], pkgs: [3.6, 4, 4.5], selected: [25, 30, 28] },
      { name: 'TCS', months: [11, 10, 11], roles: ['Developer', 'Systems Engineer'], pkgs: [3.5, 3.8, 4], selected: [30, 35, 32] },
      { name: 'Razorpay', months: [9, 10, 9], roles: ['Backend Dev', 'Frontend Dev'], pkgs: [15, 18, 22], selected: [4, 3, 5] },
      { name: 'Flipkart', months: [8, 8, 9], roles: ['SDE', 'Product Analyst'], pkgs: [20, 22, 25], selected: [5, 4, 6] },
      { name: 'Wipro', months: [12, 11, 12], roles: ['Project Engineer', 'Developer'], pkgs: [3.5, 3.8, 4], selected: [20, 22, 18] },
    ];

    for (const dc of driveCompanies) {
      for (let y = 0; y < 3; y++) {
        await client.query(
          `INSERT INTO drive_history (company_name, year, month, role, package, students_selected)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [dc.name, 2023 + y, dc.months[y], dc.roles[y % dc.roles.length], dc.pkgs[y], dc.selected[y]]
        );
      }
    }
    console.log('✓ 24 drive history records created');

    // ─── 9. Update readiness scores ─────────────────────────
    for (const sid of studentIds) {
      const student = await client.query('SELECT * FROM students WHERE id = $1', [sid]);
      if (student.rows.length > 0) {
        const s = student.rows[0];
        const cgpaScore = Math.min(parseFloat(s.cgpa) / 10, 1) * 25;
        const skillsScore = Math.min((s.skills || []).length / 8, 1) * 20;
        const internshipScore = Math.min((s.internship_count || 0) / 2, 1) * 15;
        let contestScore = 0;
        const rank = s.contest_rank || Infinity;
        if (rank <= 1000) contestScore = 15;
        else if (rank <= 5000) contestScore = 10;
        else if (rank <= 10000) contestScore = 5;
        const mockScore = Math.min((s.mock_tests_taken || 0) / 5, 1) * 10;
        const resumeScore = s.resume_complete ? 10 : 0;
        const penalty = (s.backlog_count || 0) * 5;
        const total = Math.max(0, Math.round(cgpaScore + skillsScore + internshipScore + contestScore + mockScore + resumeScore - penalty));
        await client.query('UPDATE students SET readiness_score = $1 WHERE id = $2', [total, sid]);
      }
    }
    console.log('✓ Readiness scores calculated');

    await client.query('COMMIT');
    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📋 Login Credentials (password: password123 for all):');
    console.log('   Admin:   admin@placement.edu');
    console.log('   Student: student1@college.edu');
    console.log('   Company: hr@google.com');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
