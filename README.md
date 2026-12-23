# CareerSync AI

A full-stack web application that scores resumes, compares them with job descriptions, ranks job listings by fit, turns skill gaps into a learning plan and tracks applications.

**Live demo:** https://client-pi-pied-95.vercel.app

The API runs on a free instance that sleeps when idle, so the first request can take up to a minute.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Security](#security)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)

## Features

- **Resume analysis:** upload a PDF or DOCX and get an overall score, five section scores, strengths, weaknesses and prioritized edits. Past analyses are kept for comparison.
- **ATS compatibility check:** compare a resume with a job description to see matching and missing keywords. Reports can be viewed side by side.
- **Job matching:** listings ranked against a resume, with search, filters, saved jobs and an optional AI review of each match.
- **Skill gaps and roadmap:** compare a resume with a target role and get a learning plan with topics, resources, projects and progress tracking.
- **Application tracker:** drag-and-drop board, searchable list and charts.
- **Dashboard:** latest scores, applications, learning progress and recent activity.
- **Job administration:** administrators create and maintain listings.

Scores are AI-generated estimates meant to guide edits. They do not come from an employer's applicant tracking system and do not predict hiring decisions.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS, Motion, Recharts, Axios |
| Backend | Node.js 24, Express 5, Zod, Multer, Helmet |
| Database | MongoDB Atlas, Mongoose |
| AI | Google Gemini API |
| Authentication | JSON Web Tokens, bcrypt |
| Hosting | Vercel (frontend), Render (API) |

## Architecture

```text
React SPA (Vercel)
   |  HTTPS, JSON, bearer token
   v
Express API (Render)
   |-- MongoDB Atlas   accounts, resume text, results, jobs, applications
   |-- Google Gemini   resume, ATS, job match, skill gap and roadmap requests
```

### Design notes

- **Validated AI output.** Gemini returns JSON that is checked against a Zod schema before anything is saved.
- **Evidence-based matching.** A skill counts as matched only if the resume text supports it.
- **No repeated requests.** Analyses, reports and matches are stored with a hash of their input. The same input returns the saved result without calling Gemini again.
- **Curated learning links.** Roadmap resources come from `server/src/data/learningResources.js`. The model picks entries from that list and never writes URLs.
- **Isolated file parsing.** Uploads stay in memory and are parsed in a worker thread with memory and time limits. Only the extracted text is stored.

### Project structure

```text
client/
  src/api/            API client, one module per resource
  src/components/     UI components, grouped by feature
  src/context/        Authentication state
  src/hooks/          Shared data-loading hooks
  src/pages/          Route components
  vercel.json         SPA rewrites and security headers
server/
  scripts/            Administrative scripts
  src/config/         Environment, database, CORS and Helmet
  src/controllers/    Request handlers
  src/data/           Curated learning resources
  src/middleware/     Authentication, validation, uploads and rate limits
  src/models/         Mongoose models and indexes
  src/prompts/        Gemini prompts
  src/routes/         Route definitions
  src/schemas/        Zod schemas for requests and Gemini responses
  src/services/       Business logic
  src/utils/          Shared helpers
  src/workers/        Resume text extraction
docs/
  DEPLOYMENT.md       Production setup and operations
```

## Getting started

### Prerequisites

- [Node.js 24](https://nodejs.org)
- A MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A [Gemini API key](https://aistudio.google.com/apikey) for the AI features

### Installation

```shell
git clone https://github.com/Charchitsahoo/Career-Sync-AI.git
cd Career-Sync-AI
npm --prefix server ci
npm --prefix client ci
```

Create the environment files, then set `MONGODB_URI`, `JWT_SECRET` and `GEMINI_API_KEY` in `server/.env`:

```shell
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Start the API and the client in separate terminals:

```shell
npm --prefix server run dev
```

```shell
npm --prefix client run dev
```

The client runs at http://localhost:5173 and the API at http://localhost:5000.

### Administrator access

Only administrators can add job listings. Register an account in the app, then grant it access:

```shell
npm --prefix server run admin -- you@example.com
```

Add `--remove` to revoke it.

### Scripts

| Command | Description |
| --- | --- |
| `npm --prefix server run dev` | Start the API and restart on changes |
| `npm --prefix server start` | Start the API |
| `npm --prefix server run admin` | Grant or revoke administrator access |
| `npm --prefix client run dev` | Start the Vite development server |
| `npm --prefix client run build` | Build the client into `client/dist` |
| `npm --prefix client run preview` | Serve the production build locally |

## Configuration

### Server

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Production | | Connection string, including the database name |
| `JWT_SECRET` | Always | | Token signing key, at least 32 random characters |
| `CLIENT_ORIGINS` | Production | `http://localhost:5173` in development | Comma-separated origins allowed to call the API |
| `GEMINI_API_KEY` | AI features | | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model name |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime, such as `12h` or `7d` |
| `NODE_ENV` | Production | `development` | Set to `production` when deployed |
| `PORT` | No | `5000` | HTTP port. Render sets it automatically |

The server validates its configuration at startup and exits with a list of the variables that need fixing.

### Client

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Production | `http://localhost:5000` | API base URL |

Vite includes this value in the public bundle, so it must never contain a secret.

## API reference

Endpoints are prefixed with `/api`. All of them except `/health`, `/auth/register` and `/auth/login` require an `Authorization: Bearer <token>` header.

| Endpoint | Description |
| --- | --- |
| `GET /health` | API and database status |
| `POST /auth/register` | Create an account |
| `POST /auth/login` | Log in and receive a token |
| `GET, PATCH /auth/me` | Read or update the current account |
| `GET /dashboard` | Dashboard summary |
| `GET, POST /resumes` | List or upload resumes |
| `GET, PUT, DELETE /resumes/:id` | Read, replace or delete a resume |
| `GET, POST /resumes/:id/analyses` | List past analyses or run a new one |
| `GET /resumes/:id/analyses/:analysisId` | Read an analysis |
| `GET, POST /ats-reports` | List reports or check a job description |
| `GET, DELETE /ats-reports/:id` | Read or delete a report |
| `GET /jobs` | Search and filter listings |
| `GET /jobs/:id` | Read a listing with its match |
| `POST /jobs/:id/match` | Request an AI review of the match |
| `PUT, DELETE /jobs/:id/save` | Save or unsave a listing |
| `POST /jobs` | Create a listing (administrators) |
| `PUT, DELETE /jobs/:id` | Update or delete a listing (administrators) |
| `GET, POST /skill-gaps` | List analyses or compare a resume with a role |
| `GET, DELETE /skill-gaps/:id` | Read or delete an analysis and its roadmap |
| `POST /skill-gaps/:id/roadmap` | Generate the learning roadmap |
| `PATCH /skill-gaps/:id/skills/:skillId` | Update progress on a skill |
| `PATCH /skill-gaps/:id/tasks/:taskId` | Update progress on a task |
| `GET, POST /applications` | List or create applications |
| `POST /applications/from-job` | Track an existing listing |
| `GET /applications/stats` | Application statistics |
| `GET, PUT, DELETE /applications/:id` | Read, update or delete an application |
| `PATCH /applications/:id/status` | Change the status |

Successful responses:

```json
{ "success": true, "data": {} }
```

Errors, where `errors` appears only for invalid fields:

```json
{ "success": false, "message": "Please check the highlighted fields", "errors": { "email": "Enter a valid email address" } }
```

## Security

- Passwords are hashed with bcrypt (12 rounds) and never returned by the API.
- Queries for private data are scoped to the owner. Requests for another user's records return `404`.
- Request bodies are validated on the server, including against query operator injection.
- Uploads are limited to 5 MB and verified by content, not only by extension.
- Rate limits apply to authentication, uploads, AI requests and overall traffic. Each AI feature allows 10 requests per account per hour.
- The API sets security headers with Helmet and accepts browser requests only from allowed origins. The client is served with a content security policy.

## Deployment

The client is deployed to Vercel and the API to Render, both from `main`. See the [deployment guide](docs/DEPLOYMENT.md) for setup, verification and rollback.

## Known limitations

- Password reset, email verification and account deletion are not implemented.
- Tokens stay valid until they expire. Logging out only removes the token from the browser.
- Rate limits are held in memory, so they reset on restart and assume a single instance.
- Scanned or image-only resumes are not supported.
- Job listings are added by administrators, not imported from external job boards.
