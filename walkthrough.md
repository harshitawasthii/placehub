# PlaceHub — Build Walkthrough

## What Was Built

A complete, production-ready **Smart Placement Management System** for a college — full-stack with:
- **Backend**: Node.js + Express, PostgreSQL (raw SQL), JWT auth
- **Frontend**: React 18 + Vite, Tailwind CSS, Recharts
- **5 AI/Smart Services**: Readiness scoring, job matching, skill gaps, drive prediction, offer comparison

---

## Architecture Summary

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite :5173)"]
        Auth[Auth Pages]
        Student[Student Pages - 7]
        Company[Company Pages - 3]
        Admin[Admin Pages - 7]
    end

    subgraph Backend["Backend (Express :5000)"]
        Routes[8 Route Groups]
        Controllers[8 Controllers]
        Services[5 AI Services]
        Middleware[Auth + Validate + Error]
    end

    subgraph Database["PostgreSQL"]
        Tables[10 Tables]
    end

    Frontend -->|Axios + JWT| Backend
    Backend -->|pg Pool| Database
```

---

## Files Created

| Category | Count | Key Files |
|----------|-------|-----------|
| Database migrations | 10 | `001_users.sql` → `010_refresh_tokens.sql` |
| Backend middleware | 3 | `auth.js`, `validate.js`, `error.js` |
| Backend services | 5 | readiness, matching, skillGap, predictor, offerCompare |
| Backend controllers | 8 | auth, student, company, job, application, analytics, alumni, notification |
| Backend routes | 9 | One per domain + offers |
| Frontend components | 9 | Navbar, ReadinessScoreRing, JobCard, etc. |
| Frontend pages | 17 | Login, Register, 7 student, 3 company, 7 admin |
| API modules | 8 | One per domain |
| Config files | 5 | `.env`, `vite.config.js`, `db.js`, etc. |

---

## Seed Data Summary

| Entity | Count |
|--------|-------|
| Admin users | 1 |
| Companies | 5 (Google, Microsoft, Amazon, Infosys, Razorpay) |
| Students | 30 (varied CGPAs, branches, skills) |
| Job postings | 15 (mix of live, upcoming, completed) |
| Applications | 50 (varied statuses) |
| Placements | 8 |
| Alumni | 20 (across cities) |
| Drive history | 24 (3 years × 8 companies) |

---

## Verification Results

### Backend
- ✅ Server starts on port 5000 without errors
- ✅ All 10 migrations run successfully
- ✅ Seed script populates all tables
- ✅ API health check responds at `/api/health`

### Frontend
- ✅ Vite dev server compiles without errors on port 5173
- ✅ Login page renders with glassmorphism dark theme
- ✅ Admin login → redirects to admin dashboard with real charts
- ✅ Student login → redirects to student dashboard with readiness ring
- ✅ Jobs page shows filtered job listings with data from seeded jobs
- ✅ Navigation works across all role-based routes

### Login Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@placement.edu | password123 |
| Student | student1@college.edu | password123 |
| Company | hr@google.com | password123 |

---

## How to Run

```bash
# Terminal 1 — Backend
cd placement-portal/backend
npm run dev

# Terminal 2 — Frontend
cd placement-portal/frontend
npm run dev
```

Open http://localhost:5173
