# CareerSync AI

A web app that helps job seekers understand their resume, compare it with real job descriptions, close skill gaps and keep track of applications.

- **Live app:** `https://YOUR-APP.vercel.app` (add after deployment)
- **API health check:** `https://YOUR-API.onrender.com/api/health` (add after deployment)

## Features

- **Accounts:** register, log in and change your name. Everything you store is private to your account.
- **Resumes:** upload PDF or DOCX files up to 5 MB. The text is extracted and the file itself is not kept.
- **Resume analysis:** a score, strengths, weaknesses and prioritized suggestions, with a history.
- **ATS compatibility checker:** matching and missing keywords for a job description, with side-by-side comparison of reports.
- **Job recommendations:** listings ranked against your resume, with search, filters, saved jobs and an optional AI review.
- **Skill gaps and roadmap:** a learning plan for a target role, with topics, resources, projects and progress.
- **Application tracker:** a drag-and-drop board, a searchable list and analytics.
- **Dashboard:** your latest scores, applications, learning progress and recent activity in one place.
- **Job management:** administrators add and maintain the listings.

Scores are AI-generated estimates. They are not scores from an employer's applicant tracking system, and they do not predict hiring decisions.

## Technology

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS, Motion, Recharts, Axios |
| Backend | Node.js 24, Express 5, Zod, Multer, Helmet |
| Database | MongoDB Atlas with Mongoose |
| AI | Google Gemini API |
| Login | JSON Web Tokens and bcrypt |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture

```text
Browser (React, on Vercel)
   |  HTTPS, JSON, login token in the Authorization header
   v
Express API (on Render)
   |-- MongoDB Atlas: accounts, resume text, results, jobs, applications
   |-- Google Gemini: resume, ATS, job match, skill gap and roadmap requests
```

```text
client/                  React app
  src/api/               One module per API area
  src/components/        Reusable interface parts
  src/context/           The logged-in user
  src/hooks/             Loading and saving data
  src/pages/             One file per page
  vercel.json            Page routing and security headers
server/                  Express API
  scripts/setAdmin.js    Gives or removes admin rights
  src/config/            Environment, database, CORS and security headers
  src/routes/            Addresses and access rules
  src/controllers/       Requests and responses
  src/services/          Application logic
  src/models/            Database collections and indexes
  src/schemas/           Validation of requests and AI replies
  src/prompts/           Instructions sent to Gemini
  src/workers/           Text extraction, separate from the API
docs/DEPLOYMENT.md       Going live, step by step
```

Every AI result is checked against a schema before it is saved. The same resume and job are never sent twice, because results are stored and reused.

## Run it locally

You need [Node.js 24](https://nodejs.org), a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and a free [Gemini API key](https://aistudio.google.com/apikey). The commands are for Windows PowerShell.

1. Get the code and install the packages:

   ```powershell
   git clone https://github.com/Charchitsahoo/Career-Sync-AI.git
   cd Career-Sync-AI
   npm --prefix server ci
   npm --prefix client ci
   ```

2. Create the settings files, then fill in `server\.env`:

   ```powershell
   Copy-Item server\.env.example server\.env
   Copy-Item client\.env.example client\.env
   notepad server\.env
   ```

3. Start the backend:

   ```powershell
   npm --prefix server run dev
   ```

4. Start the frontend in a second terminal, then open http://localhost:5173:

   ```powershell
   npm --prefix client run dev
   ```

To add job listings, register in the app, then make your account an administrator:

```powershell
npm --prefix server run admin -- you@example.com
```

| Command | What it does |
| --- | --- |
| `npm --prefix server run dev` | Backend, restarts when a file changes |
| `npm --prefix server start` | Backend, as in production |
| `npm --prefix client run dev` | Frontend for development |
| `npm --prefix client run build` | Production build in `client/dist` |
| `npm --prefix client run preview` | Shows the production build |

## Environment variables

**Backend** (`server/.env`, or the Render dashboard)

| Name | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | In production | MongoDB connection string, with a database name |
| `JWT_SECRET` | Yes | Signs login tokens. At least 32 random characters |
| `CLIENT_ORIGINS` | In production | Frontend addresses allowed to call the API |
| `GEMINI_API_KEY` | For AI features | Everything else works without it |
| `GEMINI_MODEL` | No | Default: `gemini-3.5-flash-lite` |
| `JWT_EXPIRES_IN` | No | How long a login lasts. Default: `7d` |
| `NODE_ENV` | In production | `production` |
| `PORT` | No | Default: 5000. Render sets its own |

**Frontend** (`client/.env`, or the Vercel dashboard)

| Name | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | In production | Address of the backend. Public, so never put a secret here |

The server refuses to start in production if a required value is missing, and says which one.

## API overview

All addresses start with `/api`. Everything except health, register and login needs an `Authorization: Bearer <token>` header.

| Method and address | Purpose |
| --- | --- |
| `GET /health` | Server and database status |
| `POST /auth/register`, `POST /auth/login` | Create an account, log in |
| `GET /auth/me`, `PATCH /auth/me` | Read or rename the account |
| `GET /dashboard` | Everything on the overview page |
| `GET, POST /resumes` | List or upload resumes |
| `GET, PUT, DELETE /resumes/:id` | Read the text, replace or delete |
| `GET, POST /resumes/:id/analyses` | History, or run an AI analysis |
| `GET /resumes/:id/analyses/:analysisId` | One analysis |
| `GET, POST /ats-reports` | List reports, or check a job description |
| `GET, DELETE /ats-reports/:id` | One report |
| `GET /jobs`, `GET /jobs/:id` | Search listings, one listing with its match |
| `POST /jobs/:id/match` | AI review of a match |
| `PUT, DELETE /jobs/:id/save` | Save or unsave a job |
| `POST /jobs`, `PUT, DELETE /jobs/:id` | Manage listings (administrators) |
| `GET, POST /skill-gaps` | List analyses, or compare with a role |
| `GET, DELETE /skill-gaps/:id` | One analysis with its roadmap |
| `POST /skill-gaps/:id/roadmap` | Create the learning roadmap |
| `PATCH /skill-gaps/:id/tasks/:taskId`, `PATCH /skill-gaps/:id/skills/:skillId` | Update progress |
| `GET, POST /applications` | List or add applications |
| `POST /applications/from-job` | Track a listing |
| `GET /applications/stats` | Numbers for the charts |
| `GET, PUT, DELETE /applications/:id` | One application |
| `PATCH /applications/:id/status` | Move it to another status |

Answers look like `{ "success": true, "data": { } }`, or `{ "success": false, "message": "..." }`, with an optional `errors` object that names each invalid field.

## Security

- Passwords are hashed with bcrypt (12 rounds) and never returned.
- Every private query includes the owner. Someone else's record gives the same 404 as a missing one.
- Requests are validated, which also blocks database operators in the input.
- Uploads are checked by content and size, and read in a separate worker with memory and time limits.
- Logins, sign-ups, uploads, AI requests and total traffic are rate limited.
- Helmet, a strict CORS list and a content security policy are in place.

## Deployment

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). It covers MongoDB Atlas, Render, Vercel and the checks to make afterwards.

## Known limitations

- There is no password reset, email verification or account deletion yet.
- A login stays valid until it expires, even after logging out. Logging out removes it from the browser.
- Rate limits are kept in memory. They reset when the server restarts and assume one server.
- A free Render server sleeps when idle, so the first visit can take about a minute.
- Scanned or image-only resumes cannot be read.
- Job listings are added by administrators, not imported from job sites.
