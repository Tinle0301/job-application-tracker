# Job Application Tracker

[![CI](https://github.com/Tinle0301/job-application-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Tinle0301/job-application-tracker/actions/workflows/ci.yml)

Track job applications from wishlist to offer, with two AI helpers: **paste a job link to auto-fill the form**, and **score your resume against any job** to see matched skills, gaps and concrete edits.

![Screenshot of the tracker](docs/screenshot.png)

## Features

- **One-click status updates**: Wishlist → Applied → Assessment → Interviewing → Offer, plus Rejected and Withdrawn.
- **Automatic timeline**: a Postgres trigger records every status change, so history can't drift from the data.
- **Pipeline stats**: submitted, active, interviews, offers, response rate and interview rate.
- **Search, filter, sort.**
- **AI auto-fill** _(optional: off until enabled)_: paste a job link (LinkedIn, Greenhouse, Lever, Ashby, Workday or most career pages) or the posting text; company, role, location, salary, requirements and the full description are filled in. Only empty fields are touched.
- **AI resume match** _(optional: off until enabled)_: a 0–100 fit score per application with matched and missing skills and up to five resume suggestions. The latest score shows in the list.
- **Email sync** _(optional: off until enabled)_: connect the Gmail you apply from (read-only). "Thanks for applying" emails add new applications automatically (unsure ones wait as suggestions), and statuses move when assessment, interview, offer or rejection emails arrive. Each change can be opened to read the email and fixed with Edit. See [docs/EMAIL_SYNC.md](docs/EMAIL_SYNC.md).
- **Installable**: add it to a phone home screen or install it on a computer; it opens full screen like an app.
- **Two modes**: demo (localStorage, no setup) and Supabase (email + password sign-in, row-level security, optional AI).

## Tech stack

| Layer    | Choice                                                                |
| -------- | --------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4                           |
| Backend  | Supabase: PostgreSQL, Auth, Row-Level Security, Edge Functions (Deno) |
| AI       | Google Gemini API (free tier), with forced function calling for JSON  |
| Testing  | Vitest, React Testing Library, SQL tests against Postgres 16 in CI    |
| Tooling  | oxlint, Prettier, GitHub Actions (frontend, database, functions jobs) |

## Project structure

```
frontend/                 React app (Vite root)
  src/components/         Tracker, ApplicationTable, ApplicationForm, AutoFill, FitPanel, ResumePanel, …
  src/hooks/              useApplications – state over a TrackerApi
  src/lib/                demoApi (localStorage), filters, stats
backend/
  models/types.ts         Domain types shared by UI, services and tests
  services/               TrackerApi contract, Supabase implementation, validation, Result helpers
  migrations/             0001 schema · 0002 RLS · 0003 triggers/RPC · 0004 AI tables · … · 0007 email sync · 0008 applications from email · 0009 emails per application · 0010 email dates and postings · 0011 stage dates · … · 0014 delete account
  seed/seed.sql           Two demo users with sample data
  tests/                  SQL checks (RLS, status history) + unit tests for services and AI helpers
supabase/functions/
  parse-job/              Posting text or URL → structured fields
  match-resume/           Resume × job description → fit analysis
  read-posting/           Posting link → job description (no AI)
  email-connect/          Gmail OAuth connect / disconnect
  email-scan/             Inbox → new applications from confirmations, status updates
  _shared/                LLM client, prompts + JSON schemas + validators, HTML/URL guards
docs/                     Architecture, data model, API contract, AI features, setup, ADRs
```

Read more: [Architecture](docs/ARCHITECTURE.md) · [Data model](docs/DATA_MODEL.md) · [API contract](docs/API_CONTRACT.md) · [AI features](docs/AI_FEATURES.md) · [Email sync](docs/EMAIL_SYNC.md) · [Requirements](docs/REQUIREMENTS.md) · [Use cases](docs/USE_CASES.md) · [ADRs](docs/adr)

## Getting started

```bash
git clone https://github.com/Tinle0301/job-application-tracker.git
cd job-application-tracker
npm install
npm run dev     # http://localhost:5173 – demo mode
```

To launch with Supabase + Vercel (and later turn on AI), follow **[docs/SETUP.md](docs/SETUP.md)**.

## Scripts

| Command                   | Description                                                   |
| ------------------------- | ------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                          |
| `npm run build`           | Type-check and build to `dist/`                               |
| `npm test`                | Unit and component tests (Vitest)                             |
| `npm run db:test`         | Apply migrations + seed to `$DATABASE_URL` and run SQL checks |
| `npm run functions:check` | Type-check the Edge Functions (needs Deno)                    |
| `npm run lint`            | Lint with oxlint                                              |
| `npm run typecheck`       | Type-check without emitting                                   |
| `npm run format`          | Format with Prettier                                          |

## Security

- Every table has RLS scoped to `auth.uid()`; CI proves cross-user reads and writes fail.
- Database-enforced usage limits keep the project inside the free tiers (per-user caps, write rate limits, sign-up and storage caps). See [docs/LIMITS.md](docs/LIMITS.md).
- The Gemini API key lives only in Supabase function secrets. Functions run with the caller's JWT, so RLS applies to AI reads and writes too.
- URL fetching is guarded against SSRF; AI usage has a per-user daily limit. Details in [docs/AI_FEATURES.md](docs/AI_FEATURES.md).

## Import format

A JSON array; `company` and `role` are required, unknown statuses become `applied`.

```json
[
  {
    "company": "Example Co",
    "role": "Software Engineer",
    "status": "applied",
    "appliedOn": "2026-10-07",
    "jobDescription": "…"
  }
]
```

## Roadmap

- Kanban board with drag-and-drop between statuses
- Interview reminders and follow-up dates
- Tailored cover-letter draft from the fit analysis

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

All rights reserved. See [LICENSE](LICENSE).
