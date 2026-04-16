# Smart Placement Management System — AI Agent Build Prompt

> Paste this entire prompt into Claude Code (`claude` in your terminal) or any agentic coding tool. The agent will scaffold, implement, and wire up the full project autonomously.

---

## ROLE & MISSION

You are a senior full-stack engineer. Your job is to build a complete, production-ready **Smart Placement Management System** for a college. This is not a prototype — write real, working code with proper structure, error handling, validation, and comments. Do not stop until every feature listed below is fully implemented and the app runs end-to-end.

---

## TECH STACK

**Frontend:** React 18 + Vite, React Router v6, Tailwind CSS, Recharts (analytics), Axios  
**Backend:** Node.js + Express.js  
**Database:** PostgreSQL with raw SQL (use `pg` library — no ORM)  
**Auth:** JWT (access token + refresh token pattern)  
**AI features:** Use cosine similarity in JS for matching; use rule-based scoring for readiness score  
**Resume parsing:** Use `pdf-parse` npm package  
**Other:** `bcryptjs`, `joi` for validation, `dotenv`, `cors`, `morgan`

---

## PROJECT STRUCTURE TO SCAFFOLD

```
placement-portal/
├── backend/
│   ├── src/
│   │   ├── config/         # db.js, env validation
│   │   ├── controllers/    # one file per domain
│   │   ├── middleware/     # auth.js, error.js, validate.js
│   │   ├── routes/         # one file per domain
│   │   ├── services/       # business logic, AI features
│   │   ├── utils/          # helpers, scoring, matching
│   │   └── index.js
│   ├── migrations/         # SQL migration files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axios instances per domain
│   │   ├── components/     # reusable UI components
│   │   ├── pages/          # one folder per page
│   │   ├── hooks/          # custom hooks
│   │   ├── store/          # React Context for auth + global state
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## DATABASE SCHEMA

Create all tables via migration files in `backend/migrations/`. Run them in order.

```sql
-- 001_users.sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'company', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 002_students.sql
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  roll_no VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  branch VARCHAR(10) NOT NULL CHECK (branch IN ('CSE','ECE','ME','EE','CE','IT')),
  year INTEGER NOT NULL CHECK (year BETWEEN 1 AND 4),
  cgpa DECIMAL(4,2) NOT NULL CHECK (cgpa BETWEEN 0 AND 10),
  backlog_count INTEGER DEFAULT 0,
  phone VARCHAR(15),
  linkedin_url TEXT,
  resume_url TEXT,
  skills TEXT[] DEFAULT '{}',
  internship_count INTEGER DEFAULT 0,
  contest_rank INTEGER,
  mock_tests_taken INTEGER DEFAULT 0,
  resume_complete BOOLEAN DEFAULT FALSE,
  placement_status VARCHAR(20) DEFAULT 'eligible' CHECK (placement_status IN ('eligible','placed','not_eligible','opted_out')),
  readiness_score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 003_companies.sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  website TEXT,
  sector VARCHAR(50),
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 004_job_postings.sql
CREATE TABLE job_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  location VARCHAR(100),
  job_type VARCHAR(20) CHECK (job_type IN ('full_time','internship','ppo')),
  package_min DECIMAL(10,2),
  package_max DECIMAL(10,2),
  required_skills TEXT[] DEFAULT '{}',
  min_cgpa DECIMAL(4,2) DEFAULT 6.0,
  max_backlogs INTEGER DEFAULT 0,
  allowed_branches TEXT[] DEFAULT '{}',
  allowed_years INTEGER[] DEFAULT '{}',
  deadline TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming','live','closed','completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 005_applications.sql
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  job_id UUID REFERENCES job_postings(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'applied' CHECK (status IN ('applied','shortlisted','interview_scheduled','selected','rejected','offer_accepted','offer_declined')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  interview_date TIMESTAMPTZ,
  feedback_student TEXT,
  feedback_company TEXT,
  UNIQUE(student_id, job_id)
);

-- 006_placements.sql
CREATE TABLE placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  job_id UUID REFERENCES job_postings(id),
  company_id UUID REFERENCES companies(id),
  final_package DECIMAL(10,2),
  offer_date DATE,
  joining_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 007_alumni.sql
CREATE TABLE alumni (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(100) NOT NULL,
  branch VARCHAR(10),
  graduation_year INTEGER,
  company_name VARCHAR(100),
  role VARCHAR(100),
  city VARCHAR(100),
  country VARCHAR(100) DEFAULT 'India',
  package DECIMAL(10,2),
  linkedin_url TEXT,
  submitted_by UUID REFERENCES users(id)
);

-- 008_drive_history.sql
-- Historical data for drive timeline predictor
CREATE TABLE drive_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  role VARCHAR(100),
  package DECIMAL(10,2),
  students_selected INTEGER
);

-- 009_notifications.sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  type VARCHAR(30) DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 010_refresh_tokens.sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## BACKEND — ALL ROUTES & CONTROLLERS

### Auth (`/api/auth`)
- `POST /register` — register user (role: student/company/admin), hash password with bcryptjs, return access + refresh tokens
- `POST /login` — validate credentials, issue JWT pair
- `POST /refresh` — exchange refresh token for new access token
- `POST /logout` — invalidate refresh token

### Students (`/api/students`) — admin + student access
- `GET /` — paginated list with filters (branch, status, cgpa range, search)
- `GET /:id` — full profile with skills, placement history
- `PUT /:id` — update profile fields
- `POST /:id/resume` — upload resume (multipart), parse with pdf-parse, auto-extract skills, set resume_complete=true
- `GET /:id/matches` — run job matching algorithm, return top 10 ranked jobs with fit scores
- `GET /:id/readiness` — return readiness score breakdown
- `GET /:id/skill-gaps` — compare student skills vs top open jobs, return missing skills

### Companies (`/api/companies`) — admin + company access
- `GET /` — list all companies
- `POST /` — create company profile
- `PUT /:id` — update profile
- `GET /:id/jobs` — all postings by company

### Jobs (`/api/jobs`) — all roles
- `GET /` — list postings with filters (status, branch, cgpa, keyword)
- `POST /` — create posting (company/admin only)
- `PUT /:id` — update posting
- `DELETE /:id` — soft delete
- `GET /:id/eligible-students` — list students who meet all criteria for this job
- `GET /predictions` — drive timeline predictor: return predicted months per company based on drive_history

### Applications (`/api/applications`)
- `POST /` — student applies to a job (check eligibility before inserting)
- `GET /student/:studentId` — all applications by student
- `GET /job/:jobId` — all applicants for a job
- `PUT /:id/status` — admin/company updates application status
- `POST /:id/feedback` — student or company submits feedback after interview

### Analytics (`/api/analytics`) — admin only
- `GET /overview` — total students, placed, placement %, avg/median/highest package
- `GET /by-branch` — placement stats per branch
- `GET /by-company` — top recruiters, offer counts
- `GET /packages` — package distribution buckets
- `GET /trends` — year-over-year comparison

### Alumni (`/api/alumni`)
- `GET /` — list alumni with filters (branch, year, company, city)
- `POST /` — submit alumni record (any logged in user)
- `GET /heatmap` — grouped by city + company for map visualization

### Notifications (`/api/notifications`)
- `GET /` — list notifications for current user
- `PUT /:id/read` — mark as read
- `POST /broadcast` — admin sends notification to all students or filtered group

---

## BACKEND — SERVICES & AI FEATURES

### 1. Placement Readiness Score (`services/readinessService.js`)

Calculate a score out of 100 for each student using this exact formula:

```
cgpa_score       = min(cgpa / 10, 1) * 25          // 25 pts max
skills_score     = min(skills.length / 8, 1) * 20   // 20 pts max
internship_score = min(internships / 2, 1) * 15     // 15 pts max
contest_score    = contest_rank <= 1000 ? 15 :       // 15 pts max
                   contest_rank <= 5000 ? 10 :
                   contest_rank <= 10000 ? 5 : 0
mock_test_score  = min(mock_tests / 5, 1) * 10      // 10 pts max
resume_score     = resume_complete ? 10 : 0          // 10 pts max
backlog_penalty  = backlogs * 5                      // deduct 5 per backlog

final = max(0, cgpa_score + skills_score + internship_score +
            contest_score + mock_test_score + resume_score - backlog_penalty)
```

Return the total score AND a breakdown object with each component's score and a suggestion string. Recalculate and persist to DB whenever a student profile is updated.

### 2. Smart Job Matching (`services/matchingService.js`)

For a given student, score every open job using:

```javascript
function scoreJob(student, job) {
  // Hard eligibility gate first
  if (student.cgpa < job.min_cgpa) return 0;
  if (student.backlog_count > job.max_backlogs) return 0;
  if (!job.allowed_branches.includes(student.branch)) return 0;

  // Soft scoring (0-100)
  const skillOverlap = intersection(student.skills, job.required_skills).length;
  const skillScore = job.required_skills.length > 0
    ? (skillOverlap / job.required_skills.length) * 50 : 25;

  const cgpaScore = Math.min((student.cgpa - job.min_cgpa) / 4, 1) * 30;

  const deadlineDays = daysBetween(now, job.deadline);
  const urgencyScore = deadlineDays < 7 ? 20 : deadlineDays < 14 ? 10 : 5;

  return Math.round(skillScore + cgpaScore + urgencyScore);
}
```

Return top 10 jobs sorted by score, with the score and matched/missing skills attached.

### 3. Skill Gap Analyzer (`services/skillGapService.js`)

1. Get all open jobs the student is NOT yet applied to but is eligible for
2. Collect all required_skills across those jobs, count frequency of each
3. Find skills the student doesn't have, sorted by how often they appear
4. Return top 8 missing skills with: skill name, demand count, suggested resource (hardcoded map of skill → free resource URL)

### 4. Drive Timeline Predictor (`services/predictorService.js`)

1. Query drive_history grouped by company_name, compute average month of arrival
2. Also compute standard deviation for confidence band
3. Return array of { company, predicted_month, confidence: 'high'|'medium'|'low', avg_package, typical_roles[] }
4. Seed drive_history with at least 3 years of realistic mock data in a seed script

### 5. Offer Comparison Tool (`services/offerCompareService.js`)

Given an array of job IDs (student's offers), return for each:
- Raw package
- Cost-of-living adjusted salary (hardcode city multipliers: Bangalore 0.85, Mumbai 0.80, Hyderabad 0.90, Pune 0.92, Chennai 0.91, Remote 1.0)
- Job type label (product/service/startup — derive from company sector)
- Growth score (1–10, hardcoded per company sector)
- Work-life balance score (1–10, hardcoded per sector)
Return sorted by adjusted salary descending.

---

## FRONTEND — ALL PAGES & COMPONENTS

Build every page. Use React Router for navigation. Protect routes by role.

### Auth pages
- `/login` — email + password form, JWT stored in memory (access) + httpOnly cookie (refresh)
- `/register` — role selector (student/company), branch/roll-no for students

### Student pages
- `/dashboard` — readiness score ring, top 3 job matches, recent notifications, application status timeline
- `/jobs` — browse all open jobs, filter by branch/cgpa/skills, eligibility badge on each card
- `/jobs/:id` — job detail, eligibility check panel, apply button
- `/my-applications` — timeline view of all applications with status badges
- `/profile` — edit all profile fields, upload resume, skill tags input
- `/skill-gaps` — missing skills list with demand bars and resource links
- `/offer-compare` — select up to 3 offers, side-by-side comparison table with adjusted salary

### Company pages
- `/company/dashboard` — active postings, applicant counts, funnel stats
- `/company/jobs/new` — create job posting form (all fields)
- `/company/jobs/:id` — applicant list, filter by status, update status per applicant, submit feedback

### Admin pages
- `/admin/dashboard` — full analytics: metrics grid, branch placement bar chart, top recruiters chart, package distribution histogram
- `/admin/students` — full student table with search/filter, view profile, update status
- `/admin/companies` — company list, approve/reject
- `/admin/drives` — manage all drives, broadcast notifications
- `/admin/drive-predictor` — calendar heatmap showing predicted company arrival months
- `/admin/alumni` — alumni table + city heatmap (use Recharts ScatterChart for map approximation)
- `/admin/analytics` — deep analytics page with all charts

### Shared components to build
- `<Navbar>` — role-aware navigation
- `<ReadinessScoreRing>` — SVG ring chart with score + breakdown tooltip
- `<JobCard>` — compact job listing with eligibility badge
- `<EligibilityPanel>` — per-criteria checklist (pass/fail rows)
- `<ApplicationTimeline>` — horizontal stepper showing application stages
- `<SkillTag>` — pill with add/remove
- `<NotificationBell>` — with unread count badge, dropdown list
- `<MatchScoreBar>` — visual bar showing job fit %
- `<PackageChart>` — Recharts BarChart for package distribution
- `<DriveCalendar>` — grid of months, highlight predicted company arrival months
- `<OfferCompareTable>` — side-by-side comparison with highlighted best value

---

## MIDDLEWARE & SECURITY

```javascript
// middleware/auth.js
// Verify JWT on every protected route
// Attach req.user = { id, role } from token payload
// Separate middleware: requireRole('admin'), requireRole('company'), requireRole('student')

// middleware/validate.js
// Joi schemas for every POST/PUT body
// Return 400 with field-level errors on validation failure

// middleware/error.js
// Global error handler
// Log to console in dev, return { error: message } JSON always
// Never leak stack traces in production
```

---

## ELIGIBILITY CHECK LOGIC

Implement this as a reusable utility `utils/eligibilityCheck.js`:

```javascript
function checkEligibility(student, job) {
  const checks = [
    {
      label: 'CGPA requirement',
      required: `Min ${job.min_cgpa}`,
      actual: student.cgpa,
      pass: student.cgpa >= job.min_cgpa
    },
    {
      label: 'Backlog policy',
      required: `Max ${job.max_backlogs}`,
      actual: student.backlog_count,
      pass: student.backlog_count <= job.max_backlogs
    },
    {
      label: 'Branch eligible',
      required: job.allowed_branches.join(', '),
      actual: student.branch,
      pass: job.allowed_branches.length === 0 || job.allowed_branches.includes(student.branch)
    },
    {
      label: 'Year of study',
      required: job.allowed_years.join(', '),
      actual: student.year,
      pass: job.allowed_years.length === 0 || job.allowed_years.includes(student.year)
    },
    {
      label: 'Placement status',
      required: 'Not already placed (if company enforces)',
      actual: student.placement_status,
      pass: student.placement_status !== 'placed' // override per job if needed
    }
  ];

  const allPass = checks.every(c => c.pass);
  return { eligible: allPass, checks };
}
```

Use this function both in the backend (before inserting an application) and expose it to the frontend via the `/api/jobs/:id/eligible-students` and student job detail page.

---

## SEED DATA

Create `backend/seeds/seed.js` that inserts:
- 1 admin user
- 5 company users with company profiles
- 30 student users with varied CGPAs, branches, skills, and statuses
- 15 job postings (mix of live, upcoming, completed)
- 50 applications with varied statuses
- 20 alumni records across different cities
- 3 years of drive_history for 8 major companies

Run with: `node backend/seeds/seed.js`

---

## ENV FILE TEMPLATE

Create `.env.example` at project root:

```
# Backend
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/placement_db
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your_refresh_secret_here
REFRESH_TOKEN_EXPIRES_IN=7d

# Frontend
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## README INSTRUCTIONS

Write a complete `README.md` with:
1. Project overview and feature list
2. Prerequisites (Node 18+, PostgreSQL 14+)
3. Step-by-step setup: clone → install → create DB → run migrations → seed → start backend → start frontend
4. All available login credentials from seed data (admin, sample student, sample company)
5. Folder structure explanation
6. API route reference table
7. How each AI/smart feature works (readiness score formula, matching algorithm, skill gap logic, predictor logic)
8. Screenshots section (placeholder)

---

## EXECUTION ORDER

Execute in this exact order:
1. Scaffold all folders and package.json files
2. Install all dependencies (`npm install` in both backend/ and frontend/)
3. Write all migration SQL files
4. Write `db.js` config with connection pool
5. Write all middleware
6. Write all services (readiness, matching, skill gap, predictor, offer compare)
7. Write all controllers and routes
8. Write `index.js` and verify backend starts
9. Scaffold all frontend pages and components (structure first, then logic)
10. Wire up all API calls with axios
11. Write seed script and run it
12. Write README.md
13. Final check: hit every API endpoint and confirm responses, fix any errors

---

## QUALITY REQUIREMENTS

- Every API route must have input validation
- Every DB query must use parameterized statements (no string interpolation)
- Frontend must handle loading states, empty states, and error states for every data fetch
- No hardcoded user IDs or secrets anywhere except `.env.example`
- All date/time must be stored as UTC in DB, formatted on frontend
- Responsive layout — must work on 1280px desktop and 768px tablet
- Console must be error-free on both backend and frontend after seed

Do not ask for clarification. Make reasonable decisions and document them in code comments. Build the entire project now.
```
