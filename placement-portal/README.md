# PlaceHub — Smart Placement Management System

A production-ready college placement portal with AI-powered features including smart job matching, placement readiness scoring, skill gap analysis, drive prediction, and offer comparison.

## 🚀 Features

### For Students
- **Dashboard** with readiness score ring, top job matches, and application timeline
- **Job browsing** with filters (branch, CGPA, keyword, status)
- **Smart Job Matching** — AI scores and ranks jobs based on skill overlap, CGPA margin, and deadline urgency
- **Placement Readiness Score** — 100-point scoring with breakdown and improvement suggestions
- **Skill Gap Analysis** — identifies missing skills based on market demand across eligible jobs
- **Offer Comparison** — side-by-side comparison with cost-of-living adjusted salaries
- **Resume Upload** with automatic skill extraction from PDF
- **Application Timeline** tracking each stage from applied to placed

### For Companies
- **Dashboard** with posting stats and applicant counts
- **Job posting creation** with skills, branches, CGPA criteria
- **Applicant management** — view, filter, and update application status
- **Interview scheduling** and feedback submission

### For Admins
- **Analytics Dashboard** with metrics grid, branch placement charts, package distribution
- **Student Management** — search, filter, update placement status
- **Company Management** — view all registered companies
- **Drive Management** — manage all drives, broadcast notifications
- **Drive Timeline Predictor** — calendar heatmap predicting company arrival months
- **Alumni Network** — alumni table with city distribution visualization
- **Deep Analytics** — year-over-year trends, top recruiters, package analysis

### AI/Smart Features
1. **Readiness Score** (100 pts): CGPA (25) + Skills (20) + Internships (15) + Contests (15) + Mock Tests (10) + Resume (10) - Backlog penalty
2. **Job Matching**: Hard eligibility gates → soft scoring (skill overlap 50pts, CGPA margin 30pts, urgency 20pts)
3. **Skill Gap Analyzer**: Cross-references student skills vs open job requirements, ranks missing skills by demand
4. **Drive Predictor**: Historical average month analysis with confidence bands
5. **Offer Comparison**: COL-adjusted salary + growth score + work-life balance per sector

## 📋 Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+

## 🛠️ Setup

### 1. Clone and install

```bash
cd placement-portal

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Database

Create a PostgreSQL database:
```sql
CREATE DATABASE placement_db;
```

Edit `backend/.env` with your credentials:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/placement_db
```

### 3. Run Migrations

```bash
cd backend
npm run migrate
```

### 4. Seed Data

```bash
npm run seed
```

### 5. Start Servers

Terminal 1 — Backend:
```bash
cd backend
npm run dev
```

Terminal 2 — Frontend:
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## 🔑 Login Credentials

All accounts use password: `password123`

| Role | Email | Description |
|------|-------|-------------|
| Admin | admin@placement.edu | Full system access |
| Student | student1@college.edu | Sample student (Aarav Sharma, CSE) |
| Student | student2@college.edu | Sample student (Priya Patel, ECE) |
| Company | hr@google.com | Google company account |
| Company | hr@microsoft.com | Microsoft company account |
| Company | hr@razorpay.com | Razorpay company account |

## 📁 Project Structure

```
placement-portal/
├── backend/
│   ├── src/
│   │   ├── config/         # db.js, env.js
│   │   ├── controllers/    # Auth, Student, Company, Job, Application, Analytics, Alumni, Notification
│   │   ├── middleware/      # auth.js (JWT), validate.js (Joi), error.js
│   │   ├── routes/          # One file per domain
│   │   ├── services/        # readiness, matching, skillGap, predictor, offerCompare
│   │   ├── utils/           # eligibilityCheck.js, helpers.js
│   │   └── index.js         # Express entry point
│   ├── migrations/          # 10 SQL migration files
│   ├── seeds/               # seed.js with test data
│   └── uploads/             # Resume storage
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client + all API modules
│   │   ├── components/      # Navbar, ReadinessScoreRing, JobCard, etc.
│   │   ├── hooks/           # useFetch
│   │   ├── pages/           # student/, company/, admin/, Login, Register
│   │   ├── store/           # AuthContext
│   │   ├── App.jsx          # Router + role-based routing
│   │   └── main.jsx
│   └── index.html
└── README.md
```

## 🔌 API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | - | Register user |
| POST | /api/auth/login | - | Login |
| POST | /api/auth/refresh | - | Refresh token |
| POST | /api/auth/logout | - | Logout |
| GET | /api/students | ✓ | List students (paginated, filtered) |
| GET | /api/students/:id | ✓ | Student profile |
| PUT | /api/students/:id | ✓ | Update profile |
| POST | /api/students/:id/resume | ✓ | Upload resume |
| GET | /api/students/:id/matches | ✓ | Top 10 job matches |
| GET | /api/students/:id/readiness | ✓ | Readiness score breakdown |
| GET | /api/students/:id/skill-gaps | ✓ | Skill gap analysis |
| GET | /api/companies | ✓ | List companies |
| POST | /api/companies | ✓ | Create company |
| GET | /api/companies/:id/jobs | ✓ | Company's job postings |
| GET | /api/jobs | ✓ | List jobs (filtered) |
| POST | /api/jobs | ✓ | Create job posting |
| GET | /api/jobs/:id | ✓ | Job detail |
| GET | /api/jobs/:id/eligible-students | ✓ | Eligible students for job |
| GET | /api/jobs/predictions | ✓ | Drive timeline predictions |
| POST | /api/applications | ✓ | Apply to job |
| GET | /api/applications/student/:id | ✓ | Student's applications |
| GET | /api/applications/job/:id | ✓ | Job's applicants |
| PUT | /api/applications/:id/status | ✓ | Update application status |
| GET | /api/analytics/overview | Admin | Placement overview |
| GET | /api/analytics/by-branch | Admin | Stats by branch |
| GET | /api/analytics/by-company | Admin | Top recruiters |
| GET | /api/analytics/packages | Admin | Package distribution |
| GET | /api/analytics/trends | Admin | Year-over-year trends |
| GET | /api/alumni | ✓ | Alumni list |
| GET | /api/alumni/heatmap | ✓ | Alumni city/company distribution |
| GET | /api/notifications | ✓ | User's notifications |
| POST | /api/notifications/broadcast | Admin | Send to filtered group |
| POST | /api/offers/compare | ✓ | Compare job offers |

## 🎨 Tech Stack

- **Frontend:** React 18 + Vite, React Router v6, Tailwind CSS v4, Recharts
- **Backend:** Node.js + Express.js
- **Database:** PostgreSQL with raw SQL (`pg` library)
- **Auth:** JWT (access + refresh token pattern)
- **Validation:** Joi
- **Resume Parsing:** pdf-parse

## 📸 Screenshots

_Screenshots available in the walkthrough artifact._
