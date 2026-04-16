# Smart Placement Management System — Implementation Plan

A production-ready college placement portal with React 18 + Vite frontend, Node.js/Express backend, PostgreSQL database, JWT auth, and 5 AI/smart features.

---

## Scope Summary

| Area | Count |
|------|-------|
| Database tables | 10 |
| API route groups | 8 (Auth, Students, Companies, Jobs, Applications, Analytics, Alumni, Notifications) |
| API endpoints | 30+ |
| Frontend pages | 15+ |
| Shared components | 12 |
| AI/Smart services | 5 (Readiness, Matching, Skill Gap, Drive Predictor, Offer Compare) |

---

## User Review Required

> [!IMPORTANT]
> **Database Requirement**: This project requires **PostgreSQL 14+** running locally. Please confirm you have PostgreSQL installed and can provide connection credentials. I'll use `postgresql://postgres:postgres@localhost:5432/placement_db` as the default — let me know if you need different credentials.

> [!IMPORTANT]
> **Tailwind CSS**: The requirements spec says Tailwind CSS for styling. Since you didn't explicitly request it in our conversation, I'll follow the spec's requirement and use **Tailwind CSS v3** as specified. Let me know if you prefer vanilla CSS instead.

> [!WARNING]
> **Resume Upload**: The spec mentions multipart file upload for resumes. I'll use `multer` for file handling and store files locally in `backend/uploads/`. No cloud storage is configured.

---

## Proposed Changes

### Phase 1: Project Scaffolding & Configuration

#### [NEW] Root files
- `placement-portal/.env.example` — Environment template
- `placement-portal/README.md` — Full documentation

#### [NEW] Backend scaffold (`placement-portal/backend/`)
- `package.json` with all deps: `express`, `pg`, `bcryptjs`, `jsonwebtoken`, `joi`, `cors`, `morgan`, `dotenv`, `pdf-parse`, `multer`, `uuid`
- `src/index.js` — Express server entry point
- `src/config/db.js` — PostgreSQL connection pool
- `src/config/env.js` — Environment validation

#### [NEW] Frontend scaffold (`placement-portal/frontend/`)
- Vite + React 18 project via `npx create-vite`
- Install: `react-router-dom`, `axios`, `recharts`, `tailwindcss`

---

### Phase 2: Database Migrations

#### [NEW] `backend/migrations/` — 10 SQL files
- `001_users.sql` through `010_refresh_tokens.sql`
- Exact schemas from the spec with UUIDs, constraints, and foreign keys
- `migrate.js` runner script to execute them in order

---

### Phase 3: Backend Middleware

#### [NEW] `backend/src/middleware/`
- `auth.js` — JWT verification, `requireRole()` guards
- `validate.js` — Joi schema validation wrapper
- `error.js` — Global error handler (no stack leaks in prod)

---

### Phase 4: Backend Services (AI Features)

#### [NEW] `backend/src/services/`
| Service | File | Description |
|---------|------|-------------|
| Readiness Score | `readinessService.js` | 100-point scoring with breakdown + suggestions |
| Job Matching | `matchingService.js` | Hard eligibility gates + soft scoring (skill overlap, CGPA, urgency) |
| Skill Gap | `skillGapService.js` | Cross-reference student skills vs open job requirements |
| Drive Predictor | `predictorService.js` | Historical average month + confidence bands |
| Offer Compare | `offerCompareService.js` | COL-adjusted salary + growth/WLB scores |

#### [NEW] `backend/src/utils/`
- `eligibilityCheck.js` — Reusable eligibility checker (5 criteria)
- `helpers.js` — Date helpers, array intersection, etc.

---

### Phase 5: Backend Controllers & Routes

#### [NEW] `backend/src/controllers/` + `backend/src/routes/`

| Domain | Key Endpoints |
|--------|--------------|
| Auth | register, login, refresh, logout |
| Students | CRUD, resume upload, matches, readiness, skill-gaps |
| Companies | CRUD, list jobs by company |
| Jobs | CRUD, eligible-students, predictions |
| Applications | apply, list by student/job, update status, feedback |
| Analytics | overview, by-branch, by-company, packages, trends |
| Alumni | CRUD, heatmap data |
| Notifications | list, mark read, broadcast |

---

### Phase 6: Seed Data

#### [NEW] `backend/seeds/seed.js`
- 1 admin, 5 companies, 30 students, 15 jobs, 50 applications, 20 alumni, 3 years × 8 companies drive history
- Realistic data with varied CGPAs, branches, skills, statuses

---

### Phase 7: Frontend — Core Setup

#### [NEW] `frontend/src/store/`
- `AuthContext.jsx` — JWT auth state, login/logout, token refresh
- `NotificationContext.jsx` — Notification state

#### [NEW] `frontend/src/api/`
- `client.js` — Axios instance with interceptors (auth headers, token refresh)
- Domain-specific API modules: `auth.js`, `students.js`, `companies.js`, `jobs.js`, `applications.js`, `analytics.js`, `alumni.js`, `notifications.js`

#### [NEW] `frontend/src/hooks/`
- `useAuth.js`, `useFetch.js`, `useNotifications.js`

---

### Phase 8: Frontend — Shared Components

#### [NEW] `frontend/src/components/`
12 shared components: `Navbar`, `ReadinessScoreRing`, `JobCard`, `EligibilityPanel`, `ApplicationTimeline`, `SkillTag`, `NotificationBell`, `MatchScoreBar`, `PackageChart`, `DriveCalendar`, `OfferCompareTable`, `ProtectedRoute`

---

### Phase 9: Frontend — Pages

#### [NEW] `frontend/src/pages/`

**Auth**: Login, Register  
**Student**: Dashboard, Jobs, JobDetail, MyApplications, Profile, SkillGaps, OfferCompare  
**Company**: Dashboard, NewJob, JobApplicants  
**Admin**: Dashboard, Students, Companies, Drives, DrivePredictor, Alumni, Analytics

---

## Execution Order

1. Scaffold folders + `package.json` files
2. Install dependencies (backend + frontend)
3. Write migration SQL files + runner
4. Write `db.js` config + env validation
5. Write all middleware (auth, validate, error)
6. Write all 5 AI services + utilities
7. Write all controllers and routes
8. Write `index.js`, verify backend starts
9. Build all frontend components (structure → logic)
10. Wire up all API calls with Axios
11. Write seed script
12. Write README.md
13. Final verification

---

## Verification Plan

### Automated Tests
- Start backend server and confirm no errors
- Run seed script to populate database
- Start frontend dev server and confirm compilation

### Manual Verification
- Test all API endpoints via the frontend UI
- Verify role-based access (student vs company vs admin views)
- Check responsive layout at 1280px and 768px
- Confirm all charts render with seeded data
