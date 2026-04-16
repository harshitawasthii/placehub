# PlaceHub — Complete Technical Theory Documentation

> This document covers the full technical theory behind every technology, design pattern, algorithm, and architectural decision used in the Smart Placement Management System.

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Frontend Technologies](#2-frontend-technologies)
3. [Backend Technologies](#3-backend-technologies)
4. [Database — PostgreSQL](#4-database--postgresql)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [API Design — RESTful Architecture](#6-api-design--restful-architecture)
7. [Middleware Pipeline](#7-middleware-pipeline)
8. [AI/Smart Features — Algorithms & Theory](#8-aismart-features--algorithms--theory)
9. [Frontend Architecture Patterns](#9-frontend-architecture-patterns)
10. [Security Practices](#10-security-practices)
11. [Data Flow — End to End](#11-data-flow--end-to-end)
12. [Database Schema Design Theory](#12-database-schema-design-theory)
13. [Error Handling Strategy](#13-error-handling-strategy)
14. [Performance Considerations](#14-performance-considerations)

---

## 1. System Architecture Overview

### Three-Tier Architecture

PlaceHub follows the classic **three-tier architecture**:

```
┌─────────────────────────────────────────────────────────────┐
│                   PRESENTATION TIER                         │
│              React 18 + Vite (Port 5173)                    │
│    Browser renders UI, handles user interactions            │
└──────────────────────┬──────────────────────────────────────┘
                       │  HTTP/JSON (Axios + JWT)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION TIER                          │
│            Node.js + Express (Port 5000)                    │
│    Business logic, validation, auth, AI services            │
└──────────────────────┬──────────────────────────────────────┘
                       │  SQL (pg driver, connection pool)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                     DATA TIER                               │
│              PostgreSQL 14+ (Port 5432)                     │
│    10 tables with UUID PKs, constraints, arrays             │
└─────────────────────────────────────────────────────────────┘
```

**Why three-tier?**
- **Separation of concerns**: Each tier handles one responsibility
- **Scalability**: Tiers can be scaled independently (e.g., multiple backend instances behind a load balancer)
- **Maintainability**: Changes in one tier don't force changes in others
- **Testability**: Each tier can be tested in isolation

### Client-Server Model

The app uses a **client-server model** where:
- The **client** (React app in the browser) sends HTTP requests
- The **server** (Express app) processes requests, queries the database, and returns JSON responses
- Communication is **stateless** — each request carries its own authentication token (JWT)

---

## 2. Frontend Technologies

### 2.1 React 18

**What it is:** A declarative, component-based JavaScript library for building user interfaces, developed by Meta (Facebook).

**Core Concepts Used:**

#### Components
React uses a **component-based architecture** where UI is broken into reusable, self-contained pieces. In PlaceHub:
- **Functional Components** — All components are functions that return JSX (e.g., `Navbar`, `JobCard`, `ReadinessScoreRing`)
- **Props** — Data flows from parent to child via props (e.g., `<JobCard job={jobData} />`)
- **Composition** — Complex UIs are built by composing smaller components

#### Hooks
React Hooks allow function components to use state and lifecycle features:

| Hook | Usage in PlaceHub |
|------|------------------|
| `useState` | Manages local component state (form values, loading flags, filter selections) |
| `useEffect` | Runs side effects — fetching data on mount, setting up intervals for notifications |
| `useContext` | Accesses auth state from `AuthContext` without prop drilling |
| `useCallback` | Memoizes the `login`, `register`, `logout` functions to prevent unnecessary re-renders |
| `useRef` | References DOM elements (notification dropdown for click-outside detection) |
| `useNavigate` | Programmatic navigation after login/logout |
| `useLocation` | Reads current URL path for active nav link highlighting |
| `useParams` | Extracts URL parameters (e.g., `:id` from `/jobs/:id`) |

#### Virtual DOM
React maintains a **Virtual DOM** — a lightweight in-memory representation of the real DOM. When state changes:
1. React creates a new Virtual DOM tree
2. It **diffs** the new tree against the previous one
3. Only the changed nodes are updated in the real DOM (**reconciliation**)

This makes UI updates efficient even with frequent state changes (e.g., real-time notification counts).

#### JSX
JSX is a **syntax extension** that lets you write HTML-like code inside JavaScript:
```jsx
// JSX compiles to React.createElement() calls
<div className="glass-card">
  <h3>{job.title}</h3>
</div>
```

#### Strict Mode
The app wraps everything in `<StrictMode>` which:
- Detects unsafe lifecycle methods
- Warns about deprecated APIs
- Double-invokes certain functions in development to detect side effects

---

### 2.2 Vite

**What it is:** A next-generation frontend build tool that provides instant server start and lightning-fast Hot Module Replacement (HMR).

**How it works:**

1. **Dev Server**: Uses **native ES modules** in the browser — instead of bundling the entire app on every change, Vite serves modules directly. The browser's native `import` statements fetch only what's needed.

2. **Hot Module Replacement (HMR)**: When you edit a file, Vite only replaces the changed module, preserving application state. This makes development feedback instant.

3. **Build**: For production, Vite uses **Rollup** under the hood to create optimized, tree-shaken, code-split bundles.

4. **Proxy**: Vite's dev server proxies `/api` requests to the Express backend:
   ```javascript
   // vite.config.js
   proxy: {
     '/api': { target: 'http://localhost:5000', changeOrigin: true }
   }
   ```
   This avoids CORS issues during development by making the frontend and backend appear to be on the same origin.

**Why Vite over Webpack?**
- 10-100x faster cold start (no bundling needed for dev)
- Instant HMR regardless of project size
- Simpler configuration
- Native ES module support

---

### 2.3 React Router v6

**What it is:** The standard routing library for React — maps URL paths to components.

**Concepts used:**

| Concept | Usage |
|---------|-------|
| `<BrowserRouter>` | Uses HTML5 History API for clean URLs (`/jobs/123` instead of `/#/jobs/123`) |
| `<Routes>` + `<Route>` | Declaratively maps paths to page components |
| `<Navigate>` | Redirects users (e.g., `/` → `/dashboard` based on role) |
| `<Link>` | Client-side navigation without full page reload |
| `useParams` | Extracts dynamic segments (`:id`) from URLs |
| Nested routing | Role-based route protection via `<ProtectedRoute>` wrapper |

**Route Protection Pattern:**
```jsx
<Route path="/admin/dashboard"
  element={
    <ProtectedRoute roles={['admin']}>  // Checks auth + role
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
```

---

### 2.4 Axios

**What it is:** A promise-based HTTP client for making API requests from the browser.

**Why Axios over fetch?**
- Automatic JSON parsing
- Request/response **interceptors** (critical for JWT handling)
- Automatic error handling for non-2xx status codes
- Request cancellation support
- Browser compatibility

**Interceptor Pattern in PlaceHub:**

```
Request Flow:
  Component calls API → Axios Request Interceptor adds JWT → Server

Response Flow:
  Server responds → Axios Response Interceptor checks for 401
    → If 401: automatically refreshes token and retries the original request
    → If success: passes data to component
```

This pattern is called **transparent token refresh** — the component making the API call doesn't need to know about token expiration.

---

### 2.5 Recharts

**What it is:** A composable charting library built on React and D3.js.

**Charts used in PlaceHub:**
- **BarChart** — Branch placement stats, package distribution, top recruiter comparisons
- **LineChart** — Year-over-year placement trends (placements count + avg package)
- **ScatterChart** — Alumni city distribution visualization

**How it works:** Recharts uses **SVG rendering** — each chart element is an SVG node, making charts scalable and interactive. The `<ResponsiveContainer>` wrapper automatically resizes charts to fit the parent container.

---

### 2.6 Tailwind CSS (v4)

**What it is:** A utility-first CSS framework that provides low-level CSS utility classes.

**How it's used in PlaceHub:**
- Integrated via `@tailwindcss/vite` plugin
- Imported with `@import "tailwindcss"` in `index.css`
- Custom design system built on top with CSS custom properties (variables)
- Custom classes like `.glass-card`, `.btn-primary`, `.badge-success` extend Tailwind's base

**Utility-First Philosophy:**
Instead of writing custom CSS for every component, you compose styles from pre-existing utilities. PlaceHub combines this with custom CSS for the glassmorphism design system.

---

## 3. Backend Technologies

### 3.1 Node.js

**What it is:** A JavaScript runtime built on Chrome's V8 engine that executes JavaScript on the server.

**Key characteristics:**
- **Single-threaded with Event Loop**: Node uses one thread but handles concurrency through an asynchronous, event-driven, non-blocking I/O model
- **Event Loop**: Processes I/O operations (DB queries, file reads) asynchronously, allowing the single thread to handle thousands of concurrent connections
- **V8 Engine**: Compiles JavaScript directly to machine code for fast execution

**Why Node for this project?**
- Same language (JavaScript) on frontend and backend — shared knowledge
- Excellent for I/O-heavy applications (API servers with database queries)
- Rich npm ecosystem for every feature needed

**Event Loop Phases (simplified):**
```
   ┌───────────────────────┐
┌─>│       timers          │  ← setTimeout, setInterval callbacks
│  └──────────┬────────────┘
│  ┌──────────┴────────────┐
│  │    I/O callbacks      │  ← DB query results, file reads
│  └──────────┬────────────┘
│  ┌──────────┴────────────┐
│  │       poll            │  ← Incoming connections, data
│  └──────────┬────────────┘
│  ┌──────────┴────────────┐
│  │       check           │  ← setImmediate callbacks
│  └──────────┬────────────┘
└─────────────┘
```

---

### 3.2 Express.js

**What it is:** A minimal, flexible web framework for Node.js that provides routing, middleware, and HTTP utility methods.

**Core concepts used:**

#### Middleware Pipeline
Express processes requests through a **pipeline of middleware functions**:
```
Request → cors() → json() → morgan() → route handler → response
                                              ↓ (on error)
                                        errorHandler()
```

Each middleware has access to `(req, res, next)`:
- `req` — the incoming request object
- `res` — the response object
- `next()` — passes control to the next middleware

#### Router
Express Router groups related routes:
```javascript
const router = express.Router();
router.get('/', controller.getAll);      // GET /api/students
router.get('/:id', controller.getById);  // GET /api/students/abc-123
app.use('/api/students', router);
```

#### Static File Serving
`express.static()` serves uploaded resumes directly:
```javascript
app.use('/uploads', express.static(uploadsDir));
```

---

### 3.3 pg (node-postgres)

**What it is:** A non-blocking PostgreSQL client for Node.js.

**Key concepts:**

#### Connection Pool
Instead of creating a new database connection per request (expensive), `pg.Pool` maintains a **pool of reusable connections**:
```javascript
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                    // Maximum 20 connections
  idleTimeoutMillis: 30000,   // Close idle connections after 30s
  connectionTimeoutMillis: 2000, // Fail if can't connect in 2s
});
```

**Why connection pooling?**
- Creating a TCP connection + SSL handshake + authentication takes ~50-100ms
- Pool reuses existing connections, reducing latency to ~1ms
- Limits total connections to prevent overwhelming PostgreSQL

#### Parameterized Queries
All queries use **parameterized statements** to prevent SQL injection:
```javascript
// SAFE — parameters are escaped by the driver
await db.query('SELECT * FROM students WHERE id = $1', [userId]);

// DANGEROUS — never do this
await db.query(`SELECT * FROM students WHERE id = '${userId}'`);
```

The `$1, $2, ...` placeholders are replaced by the `pg` driver using proper escaping, making SQL injection impossible.

#### Transactions
For operations that must succeed or fail as a unit (atomicity):
```javascript
const client = await db.getClient();
await client.query('BEGIN');
try {
  await client.query('INSERT INTO users ...', [...]);
  await client.query('INSERT INTO students ...', [...]);
  await client.query('COMMIT');
} catch (err) {
  await client.query('ROLLBACK');
  throw err;
} finally {
  client.release(); // Return connection to pool
}
```

---

### 3.4 bcryptjs

**What it is:** A library for hashing passwords using the **bcrypt algorithm**.

**How bcrypt works:**
1. **Salt generation**: Creates a random string (salt) — ensures identical passwords produce different hashes
2. **Key derivation**: Runs the password + salt through the Blowfish cipher multiple times (cost factor)
3. **Output**: `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy`
   - `$2a$` — bcrypt version
   - `10$` — cost factor (2^10 = 1024 iterations)
   - Next 22 chars — salt
   - Remaining — hash

**Why bcrypt?**
- **Adaptive**: Cost factor can be increased as hardware gets faster
- **Salted**: Each password gets its own random salt
- **Intentionally slow**: ~100ms per hash (fast enough for login, too slow for brute-force)

**Usage in PlaceHub:**
```javascript
// Registration: hash password
const salt = await bcrypt.genSalt(10);  // Cost factor 10
const hash = await bcrypt.hash(password, salt);
// Store hash in DB

// Login: verify password
const valid = await bcrypt.compare(inputPassword, storedHash);
```

---

### 3.5 JSON Web Tokens (jsonwebtoken)

**What it is:** An open standard (RFC 7519) for securely transmitting information between parties as a JSON object.

**JWT Structure:**
```
Header.Payload.Signature

eyJhbGciOiJIUzI1NiJ9.eyJpZCI6ImFiYy0xMjMiLCJyb2xlIjoiYWRtaW4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

| Part | Content | Purpose |
|------|---------|---------|
| **Header** | `{"alg": "HS256", "typ": "JWT"}` | Specifies signing algorithm |
| **Payload** | `{"id": "abc-123", "role": "admin", "exp": 1620000000}` | Contains claims (user data) |
| **Signature** | HMAC-SHA256(header + payload, secret) | Verifies token hasn't been tampered with |

**Token Flow in PlaceHub:**
```
1. Login → Server creates JWT with user ID + role → Returns to client
2. Client stores token in localStorage
3. Each API request → Client sends token in Authorization header
4. Server verifies signature → Extracts user ID + role → Authorizes request
```

**Detailed in Section 5 below.**

---

### 3.6 Joi

**What it is:** A powerful schema validation library for JavaScript.

**How it works:**
1. Define a **schema** describing the expected shape of data
2. Validate incoming data against the schema
3. Returns either validated data or detailed error messages

```javascript
const schema = Joi.object({
  email: Joi.string().email().required(),          // Must be valid email
  password: Joi.string().min(6).required(),        // Min 6 characters
  role: Joi.string().valid('student', 'company'),  // Only these values
  cgpa: Joi.number().min(0).max(10),               // Numeric range
  skills: Joi.array().items(Joi.string()),         // Array of strings
});

const { error, value } = schema.validate(requestBody, {
  abortEarly: false,    // Return ALL errors, not just the first
  stripUnknown: true,   // Remove fields not in schema
});
```

**Why Joi?**
- Type coercion (string "5" → number 5)
- Conditional validation (`when` — branch field required only if role is student)
- Custom error messages
- Strips unknown fields (prevents mass assignment attacks)

---

### 3.7 Multer

**What it is:** A middleware for handling `multipart/form-data`, primarily used for file uploads.

**How file upload works:**
```
1. Frontend sends FormData with file → Content-Type: multipart/form-data
2. Multer parses the multipart stream
3. Saves file to disk (diskStorage) or memory (memoryStorage)
4. Attaches file metadata to req.file
5. Controller processes the uploaded file
```

**Configuration in PlaceHub:**
```javascript
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, `resume-${Date.now()}-${random}.pdf`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },  // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'));
  }
});
```

---

### 3.8 pdf-parse

**What it is:** A library that extracts text content from PDF files.

**How it works in PlaceHub:**
1. Student uploads resume PDF
2. `pdf-parse` reads the PDF buffer and extracts all text
3. The extracted text is searched for known technical skills (pattern matching)
4. Matched skills are automatically added to the student's profile

```javascript
const pdfData = await pdfParse(pdfBuffer);
const text = pdfData.text.toLowerCase();
const skills = commonSkills.filter(skill => text.includes(skill));
```

---

### 3.9 cors (Cross-Origin Resource Sharing)

**What it is:** A mechanism that allows servers to indicate which origins can access their resources.

**The Same-Origin Policy Problem:**
Browsers block requests from `http://localhost:5173` (frontend) to `http://localhost:5000` (backend) because they have different ports → different origins.

**How CORS solves it:**
The server sends response headers telling the browser "these origins are allowed":
```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Allow-Credentials: true
```

**Preflight Requests:**
For non-simple requests (PUT, DELETE, custom headers), the browser first sends an `OPTIONS` request to check if the actual request is allowed. The `cors` middleware handles these automatically.

---

### 3.10 morgan

**What it is:** An HTTP request logger middleware.

**Output format (dev mode):**
```
GET /api/students 200 45ms - 2.5kb
POST /api/auth/login 200 120ms - 350b
GET /api/jobs?status=live 404 3ms - 55b
```

Logs: HTTP method, URL, status code, response time, and response size. Essential for debugging API issues during development.

---

### 3.11 dotenv

**What it is:** Loads environment variables from a `.env` file into `process.env`.

**Why environment variables?**
- **Security**: Database passwords, JWT secrets never hardcoded in source code
- **Configuration**: Same code runs in development, staging, and production with different configs
- **12-Factor App**: Following the industry standard of storing config in the environment

```
# .env file (never committed to Git)
DATABASE_URL=postgresql://postgres:password@localhost:5432/placement_db
JWT_SECRET=my_super_secret_key
```

```javascript
// Access in code
require('dotenv').config();
const dbUrl = process.env.DATABASE_URL;
```

---

## 4. Database — PostgreSQL

### What is PostgreSQL?

PostgreSQL is an **open-source, object-relational database management system** (ORDBMS). It's known for:
- **ACID compliance** (Atomicity, Consistency, Isolation, Durability)
- **Advanced data types** (arrays, JSON, UUID, timestamps with timezone)
- **Referential integrity** (foreign keys, constraints)
- **Concurrent access** (MVCC — Multi-Version Concurrency Control)

### Why PostgreSQL over MySQL/MongoDB?

| Feature | PostgreSQL | MySQL | MongoDB |
|---------|-----------|-------|---------|
| Array columns | ✅ Native `TEXT[]` | ❌ | ✅ (nested docs) |
| UUID generation | ✅ `gen_random_uuid()` | ❌ (need plugin) | ✅ (ObjectId) |
| CHECK constraints | ✅ Full support | ⚠️ Limited | ❌ |
| ACID compliance | ✅ Full | ✅ Full | ⚠️ Limited |
| JSON support | ✅ `jsonb` | ✅ `JSON` | ✅ Native |
| Schema enforcement | ✅ Strong | ✅ Strong | ❌ Schemaless |

PlaceHub uses PostgreSQL arrays for `skills TEXT[]`, `allowed_branches TEXT[]`, and `allowed_years INTEGER[]` — which would require separate junction tables in MySQL.

### Key Concepts Used

#### UUID Primary Keys
```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```
- **Globally unique** — no collisions even across tables or databases
- **Non-sequential** — prevents ID enumeration attacks (can't guess `/api/students/2` after seeing `/api/students/1`)
- **Decentralized** — can generate IDs without checking the database

#### Foreign Keys & Referential Integrity
```sql
user_id UUID REFERENCES users(id) ON DELETE CASCADE
```
- **REFERENCES**: Ensures the referenced record exists
- **ON DELETE CASCADE**: If a user is deleted, their student/company profile is automatically deleted
- **Prevents orphaned records**: Can't create a student without a valid user

#### CHECK Constraints
```sql
role VARCHAR(20) CHECK (role IN ('student', 'company', 'admin'))
cgpa DECIMAL(4,2) CHECK (cgpa BETWEEN 0 AND 10)
```
The database itself enforces business rules — invalid data can never be stored, regardless of application bugs.

#### UNIQUE Constraints
```sql
UNIQUE(student_id, job_id)  -- In applications table
```
Prevents a student from applying to the same job twice — enforced at the database level.

#### Array Columns
```sql
skills TEXT[] DEFAULT '{}'
allowed_branches TEXT[] DEFAULT '{}'
```
PostgreSQL natively supports array types, allowing queries like:
```sql
WHERE $1 = ANY(allowed_branches)  -- Check if branch is in the array
```

#### TIMESTAMPTZ
```sql
created_at TIMESTAMPTZ DEFAULT NOW()
```
Stores timestamps with timezone information. All dates stored as UTC, converted to local time on the frontend.

---

## 5. Authentication & Authorization

### Authentication vs Authorization
- **Authentication** (AuthN): "Who are you?" — Verifying identity via email/password
- **Authorization** (AuthZ): "What can you do?" — Checking permissions via role

### JWT Access + Refresh Token Pattern

PlaceHub uses a **dual-token pattern** for security:

```
┌──────────┐     Login      ┌──────────┐
│  Client  │ ──────────────>│  Server  │
│          │   email/pass   │          │
│          │<──────────────│          │
│          │  access_token  │          │
│          │  refresh_token │          │
└──────────┘                └──────────┘

┌──────────┐   API Request  ┌──────────┐
│  Client  │ ──────────────>│  Server  │
│          │  Bearer token  │          │
│          │<──────────────│          │
│          │   JSON data    │          │
└──────────┘                └──────────┘

┌──────────┐  Token Expired ┌──────────┐
│  Client  │ ──────────────>│  Server  │
│          │ refresh_token  │          │
│          │<──────────────│          │
│          │ new_access_tok │          │
│          │ new_refresh_tok│          │
└──────────┘                └──────────┘
```

| Token | Lifetime | Storage | Purpose |
|-------|----------|---------|---------|
| **Access Token** | 15 minutes | localStorage | Authenticates API requests |
| **Refresh Token** | 7 days | localStorage + DB | Gets new access tokens when expired |

**Why two tokens?**
- **Short-lived access token**: If stolen, attacker has limited time
- **Long-lived refresh token**: Stored in DB, can be revoked/rotated
- **Token rotation**: Each refresh creates a new pair and invalidates the old refresh token — if an attacker steals a refresh token and the real user also uses it, the system detects the conflict

### Role-Based Access Control (RBAC)

Three roles with different permissions:

```
Admin   → Full access to all routes
Company → Company profile + own job postings + applicant management
Student → Own profile + job browsing + applications
```

Implemented via middleware:
```javascript
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Usage
router.get('/analytics', requireRole('admin'), controller.overview);
```

---

## 6. API Design — RESTful Architecture

### REST Principles

PlaceHub follows **REST** (Representational State Transfer) principles:

| Principle | Implementation |
|-----------|---------------|
| **Stateless** | No server-side sessions — JWT carries all auth state |
| **Uniform Interface** | Consistent URL patterns, HTTP methods, response formats |
| **Resource-based** | URLs represent resources: `/api/students`, `/api/jobs` |
| **HTTP Methods as Verbs** | GET=read, POST=create, PUT=update, DELETE=remove |

### URL Design Convention

```
GET    /api/students          → List all (with pagination & filters)
GET    /api/students/:id      → Get one
POST   /api/students          → Create
PUT    /api/students/:id      → Update
DELETE /api/students/:id      → Delete

GET    /api/students/:id/matches    → Sub-resource (student's job matches)
GET    /api/applications/student/:id → Filtered list
```

### HTTP Status Codes Used

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful read or update |
| 201 | Created | Successful creation (register, apply, post job) |
| 400 | Bad Request | Validation failure, ineligible applicant |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Valid token but wrong role |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate entry (unique constraint violation) |
| 500 | Internal Server Error | Unhandled server error |

### Response Format Convention

```json
// Success (single resource)
{ "message": "Profile updated", "student": { ... } }

// Success (list with pagination)
{
  "students": [...],
  "pagination": { "page": 1, "limit": 20, "total": 30, "totalPages": 2 }
}

// Error
{ "error": "Student not found." }

// Validation error
{
  "error": "Validation failed",
  "details": [
    { "field": "email", "message": "email must be a valid email" },
    { "field": "password", "message": "password length must be at least 6 characters" }
  ]
}
```

---

## 7. Middleware Pipeline

### What is Middleware?

Middleware functions are functions that have access to the **request object**, **response object**, and the **next function**. They form a **pipeline** — each request passes through them in order.

### PlaceHub Middleware Chain

```
Incoming Request
    ↓
┌─ cors() ─────────────┐  Adds CORS headers
├─ express.json() ──────┤  Parses JSON body → req.body
├─ morgan('dev') ───────┤  Logs request to console
├─ Route Matching ──────┤  Finds matching route
│    ↓                  │
│  ┌─ authenticate() ──┐│  Verifies JWT → req.user
│  ├─ requireRole() ───┤│  Checks user role
│  ├─ validate() ──────┤│  Validates req.body with Joi
│  ├─ Controller ──────┤│  Handles business logic
│  └───────────────────┘│
├─ 404 Handler ─────────┤  If no route matched
├─ errorHandler() ──────┤  Catches all errors, sanitizes response
└───────────────────────┘
    ↓
Outgoing Response
```

### Error Handling Middleware

The `asyncHandler` wrapper converts async errors into Express middleware errors:
```javascript
// Without asyncHandler — unhandled promise rejection crashes the server
router.get('/', async (req, res) => {
  const data = await db.query('BAD SQL'); // Throws, but Express doesn't catch it
});

// With asyncHandler — error is caught and passed to errorHandler
router.get('/', asyncHandler(async (req, res) => {
  const data = await db.query('BAD SQL'); // Error caught, sent to errorHandler
}));
```

---

## 8. AI/Smart Features — Algorithms & Theory

### 8.1 Placement Readiness Score

**Algorithm Type:** Rule-based weighted scoring system

**Formula:**
```
Total Score = max(0, CGPA + Skills + Internships + Contests + MockTests + Resume - BacklogPenalty)

Where:
  CGPA Score       = min(cgpa / 10, 1) × 25          [0-25 points]
  Skills Score     = min(skillCount / 8, 1) × 20      [0-20 points]
  Internship Score = min(internships / 2, 1) × 15     [0-15 points]
  Contest Score    = rank ≤ 1000 → 15                  [0-15 points]
                     rank ≤ 5000 → 10
                     rank ≤ 10000 → 5
                     else → 0
  Mock Test Score  = min(tests / 5, 1) × 10            [0-10 points]
  Resume Score     = complete ? 10 : 0                 [0-10 points]
  Backlog Penalty  = backlogs × 5                      [deduction]
```

**Design rationale:**
- **CGPA (25pts)**: Highest weight because it's the primary filter companies use
- **Skills (20pts)**: Technical proficiency is key for tech placements
- **Internships (15pts)**: Practical experience valued by employers
- **Contests (15pts)**: Tier-based scoring because absolute rank matters
- **Backlogs (-5 each)**: Penalty model because even one backlog can disqualify a student

The score recalculates automatically whenever the student's profile is updated.

---

### 8.2 Smart Job Matching

**Algorithm Type:** Two-phase filtering + weighted scoring

**Phase 1 — Hard Eligibility Gates (Boolean):**
```
IF student.cgpa < job.min_cgpa → REJECT (score = 0)
IF student.backlogs > job.max_backlogs → REJECT
IF student.branch NOT IN job.allowed_branches → REJECT
IF student.year NOT IN job.allowed_years → REJECT
```
Any gate failure immediately returns score 0. This prevents ineligible jobs from appearing in recommendations.

**Phase 2 — Soft Scoring (0-100):**
```
Skill Overlap Score (0-50):
  matchedSkills = intersection(student.skills, job.required_skills)
  score = (matchedSkills.length / job.required_skills.length) × 50

CGPA Margin Score (0-30):
  margin = student.cgpa - job.min_cgpa
  score = min(margin / 4, 1) × 30

Urgency Score (0-20):
  daysToDeadline < 7  → 20
  daysToDeadline < 14 → 10
  else → 5
```

**Why these weights?**
- **Skills (50pts)**: Strongest predictor of job fit
- **CGPA (30pts)**: Higher CGPA = more competitive, rewarded with higher score
- **Urgency (20pts)**: Prioritizes jobs with closer deadlines to encourage timely applications

Results are sorted by score descending, top 10 returned.

---

### 8.3 Skill Gap Analyzer

**Algorithm Type:** Frequency analysis with set operations

**Steps:**
1. **Filter eligible jobs**: All open jobs where student meets CGPA + branch criteria AND hasn't applied yet
2. **Collect all required skills** across those jobs
3. **Count frequency** of each skill (how many jobs need it)
4. **Set difference**: Remove skills the student already has
5. **Rank by demand count** (descending)
6. **Return top 8** with demand bar and learning resource

```
Example:
  Student skills: {JavaScript, React, Node.js}
  Job 1 requires: {JavaScript, React, SQL}        ← SQL gap
  Job 2 requires: {Python, SQL, Docker}            ← Python, SQL, Docker gap
  Job 3 requires: {JavaScript, TypeScript, Docker}  ← TypeScript, Docker gap

  Gap analysis:
    SQL       → demandCount: 2  (most demanded)
    Docker    → demandCount: 2
    Python    → demandCount: 1
    TypeScript → demandCount: 1
```

---

### 8.4 Drive Timeline Predictor

**Algorithm Type:** Statistical analysis (mean + standard deviation)

**How it works:**
1. Groups `drive_history` records by `company_name`
2. For each company, collects the months they visited over past years
3. Calculates **mean month** (average arrival time)
4. Calculates **standard deviation** of months (consistency)
5. Maps std. deviation to **confidence level**:
   - σ ≤ 1 AND ≥ 3 data points → **High** confidence
   - σ ≤ 2 AND ≥ 2 data points → **Medium** confidence
   - Otherwise → **Low** confidence

**Example:**
```
Google visited in: Aug (2023), Sep (2024), Aug (2025)
  Mean month = (8 + 9 + 8) / 3 = 8.33 ≈ August
  Std dev = 0.47 (very consistent)
  Confidence = HIGH (σ < 1, 3 data points)
  
Prediction: Google is expected to visit in August with high confidence
```

---

### 8.5 Offer Comparison Tool

**Algorithm Type:** Multi-criteria decision analysis with normalization

**Metrics compared:**

1. **Cost-of-Living Adjusted Salary**:
   ```
   adjustedSalary = rawPackage × cityMultiplier
   
   City Multipliers (higher = cheaper = better purchasing power):
     Bangalore: 0.85  Mumbai: 0.80  Hyderabad: 0.90
     Pune: 0.92       Chennai: 0.91  Remote: 1.0
   ```

2. **Growth Score** (1-10, by sector):
   ```
   Technology: 9, Fintech: 8, Startup: 8
   E-commerce: 7, Consulting: 7, IT Services: 5
   ```

3. **Work-Life Balance Score** (1-10, by sector):
   ```
   Technology: 7, IT Services: 7, Manufacturing: 7
   Fintech: 6, Consulting: 4, Startup: 4
   ```

4. **Overall Score**: Weighted combination of adjusted salary, growth, and WLB

Results sorted by adjusted salary to help students see which offer gives the best real purchasing power.

---

## 9. Frontend Architecture Patterns

### Context API for State Management

React **Context API** provides a way to pass data through the component tree without prop drilling.

```
AuthContext provides:
  ├── user (current user object)
  ├── profile (student/company profile)
  ├── login() / register() / logout()
  ├── isStudent / isCompany / isAdmin (derived booleans)
  └── loading (auth initialization state)

Any component can access via: const { user } = useAuth();
```

**Why Context instead of Redux?**
- Simpler for this project's scope
- No boilerplate (actions, reducers, dispatch)
- Built into React — no extra dependency
- Adequate for auth + profile state (low update frequency)

### Custom Hooks for Data Fetching

The `useFetch` hook encapsulates the loading-data-error pattern:
```javascript
const { data, loading, error, refetch } = useFetch(
  () => studentsAPI.getAll({ branch: 'CSE' }),
  [branchFilter]  // dependencies that trigger re-fetch
);
```

This eliminates repetitive `useState` + `useEffect` + try/catch blocks across every page.

### Component Composition Pattern

Complex UIs are built by composing smaller components:
```
<StudentDashboard>
  ├── <ReadinessScoreRing score={75} />
  ├── <JobCard job={...} showScore />
  │     └── <MatchScoreBar score={85} />
  ├── <ApplicationTimeline status="shortlisted" />
  └── <NotificationBell />
```

---

## 10. Security Practices

| Threat | Mitigation |
|--------|-----------|
| **SQL Injection** | Parameterized queries (`$1, $2`) — never string interpolation |
| **Password Breach** | bcrypt with salt, cost factor 10 (2^10 iterations) |
| **XSS** | React auto-escapes output, no `dangerouslySetInnerHTML` used |
| **CSRF** | JWT in Authorization header (not cookies) — immune to CSRF |
| **Token Theft** | Short-lived access tokens (15min), refresh token rotation |
| **Mass Assignment** | Joi `stripUnknown: true` removes unexpected fields; allowlisted update fields |
| **Path Traversal** | Multer controls file storage path, filename generated server-side |
| **Enumeration** | UUID primary keys — can't guess sequential IDs |
| **Stack Trace Leakage** | Error handler returns generic message in production, logs details server-side |
| **Brute Force** | (Not implemented yet) Could add rate limiting via `express-rate-limit` |

---

## 11. Data Flow — End to End

### Example: Student Applies to a Job

```
1. Student clicks "Apply Now" on JobDetail page
   → React calls applicationsAPI.apply({ student_id, job_id })
   → Axios adds JWT to Authorization header
   → POST /api/applications

2. Express receives request
   → cors() middleware allows origin
   → express.json() parses body
   → authenticate() verifies JWT → req.user = { id, role: 'student' }
   → validate(applySchema) checks student_id and job_id are UUIDs
   → applicationController.apply() runs

3. Controller:
   → Fetches student from DB: SELECT * FROM students WHERE id = $1
   → Fetches job from DB: SELECT * FROM job_postings WHERE id = $1
   → checkEligibility(student, job) runs 5 criteria checks
   → If eligible: INSERT INTO applications (student_id, job_id) VALUES ($1, $2)
   → Creates notification: INSERT INTO notifications (...)
   → Returns 201 { message, application }

4. Axios receives response
   → React updates component state
   → "Applied" badge appears
   → Notification bell count increments (on next poll)
```

---

## 12. Database Schema Design Theory

### Normalization

The schema follows **Third Normal Form (3NF)**:
- **1NF**: All columns contain atomic values (no repeating groups) — skills use PostgreSQL arrays instead of CSV strings
- **2NF**: Every non-key column depends on the full primary key (UUID)
- **3NF**: No transitive dependencies — company info in `companies` table, not duplicated in `job_postings`

### Entity Relationships

```
users (1) ──── (1) students       One-to-one
users (1) ──── (1) companies      One-to-one
companies (1) ──── (N) job_postings   One-to-many
students (1) ──── (N) applications    One-to-many
job_postings (1) ──── (N) applications   One-to-many
students (1) ──── (N) placements    One-to-many
```

### Why Separate users + students/companies Tables?

**Inheritance pattern**: The `users` table handles authentication (email, password, role), while `students` and `companies` hold role-specific data. This:
- Keeps the auth table slim and fast
- Allows a single login endpoint for all roles
- Enables future role additions without modifying existing tables

---

## 13. Error Handling Strategy

### Three Layers of Error Handling

```
Layer 1: Joi Validation (400 errors)
  → Catches invalid input before it reaches business logic
  → Returns field-level error messages to the frontend

Layer 2: Business Logic (400/404 errors)
  → Controllers throw custom errors: "Student not found", "Not eligible"
  → statusCode property on Error objects

Layer 3: Global Error Handler (500 errors)
  → Catches any unhandled error from the middleware chain
  → PostgreSQL errors mapped to HTTP codes (23505 → 409 Conflict)
  → Never leaks stack traces in production
```

### Frontend Error Handling

```javascript
try {
  const { data } = await api.call();
  setData(data);
} catch (err) {
  setError(err.response?.data?.error || 'Something went wrong');
  // err.response.data contains the server's error JSON
}
```

Every page handles three states: **loading**, **data**, and **error**.

---

## 14. Performance Considerations

| Area | Optimization |
|------|-------------|
| **Database** | Connection pool (max 20), indexed UUID PKs, parameterized queries |
| **Pagination** | All list endpoints support `?page=1&limit=20` — never loads full table |
| **Frontend Bundling** | Vite tree-shakes unused code, code-splits by route |
| **Caching** | Notification polling every 30s (not every request) |
| **Lazy Loading** | Recharts components only loaded on pages that use them |
| **Connection Reuse** | HTTP Keep-Alive between frontend and backend |
| **Minimal Re-renders** | `useCallback` for auth functions, `useMemo` potential for computed values |

---

## Summary

PlaceHub combines **15 technologies** across 3 tiers, implementing **5 AI algorithms**, **30+ API endpoints**, and **17 frontend pages** — all following industry best practices for security, performance,and maintainability.

The codebase is structured for easy extension — adding a new feature means:
1. Add migration SQL
2. Write service logic
3. Write controller + route
4. Add API module in frontend
5. Build the React page
