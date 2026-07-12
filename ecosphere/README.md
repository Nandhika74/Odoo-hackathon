# EcoSphere: ESG Management Platform

A full-stack ESG (Environmental, Social, Governance) management module for ERPs,
built with **zero external dependencies** — pure Node.js on the backend, vanilla
HTML/CSS/JS on the frontend. No `npm install` required.

## Run it

```bash
node server.js
# or
npm start
```

Then open **http://localhost:4000** in your browser. You'll land on a login screen.

**Demo accounts** (seeded automatically):

| Username     | Password      | Role     |
|--------------|---------------|----------|
| `admin`      | `admin123`    | Admin    |
| `s.nair`     | `employee123` | Admin    |
| `aditi.rao`  | `employee123` | Employee |
| `karan.shah` | `employee123` | Employee |

The database seeds itself automatically on first run (`data/db.json`) with sample
departments, employees, goals, CSR activities, challenges, badges, audits,
compliance issues, training programs, and user accounts so the app is usable
immediately. Delete `data/db.json` (or call `POST /api/maintenance/reset` as
an Admin) to start fresh.

## Authentication & Roles

- Login is session-token based (`POST /api/auth/login`), with passwords hashed
  using Node's built-in `crypto.scryptSync` (see `lib/crypto.js`) — no external
  hashing library needed. Sessions live in memory (`lib/auth.js`) and are sent
  by the frontend as `Authorization: Bearer <token>` on every API call.
- Every `/api/*` route (other than login) requires a valid session; the server
  returns `401` otherwise.
- Two roles: **Admin** (full read/write access — master data, settings, approvals,
  compliance, user management) and **Employee** (read access everywhere, plus
  self-service actions: joining CSR activities/challenges, redeeming rewards,
  acknowledging policies, and completing their own training — all automatically
  scoped to their own employee record server-side).
- The Settings section and all destructive/administrative controls (delete,
  approve/reject, raise compliance issues, manage master data, configure
  scoring weights, etc.) are hidden from Employees in the UI *and* rejected
  with `403 Forbidden` server-side if called directly.
- Admins can manage accounts via `GET/POST/PUT/DELETE /api/users`.

## Architecture

- **server.js** — zero-dependency HTTP server (built-in `http` module). Serves the
  static frontend from `/public`, resolves the caller's session, and routes
  `/api/*` to the REST API.
- **lib/db.js** — a small JSON-file data layer (acts as the database). Swap this
  out for a real SQL/NoSQL database later without touching route logic — every
  route only calls `db.all/find/insert/update/remove`.
- **lib/crypto.js** — zero-dependency password hashing (scrypt) built on Node's
  `crypto` module.
- **lib/auth.js** — login/logout/session lookup.
- **lib/logic.js** — all ESG business rules in one place: notifications, badge
  auto-award, overdue compliance flagging, auto emission calculation, ESG scoring
  (Environmental/Social/Governance/Overall), and reward redemption.
- **lib/router.js** — a tiny (~40 line) path-param router, since Express isn't
  available without network access to npm.
- **routes/api.js** — every REST endpoint (see below), with role-based `allow()`
  guards on every mutating route.
- **public/** — the frontend SPA (login screen + sidebar/tabs), matching the
  provided wireframes, now with a dependency-free canvas chart library
  (`donutChart`, `barChart`, `lineChart` in `app.js`) for the dashboard and
  Diversity/Training views.

## Modules implemented

- **Environmental**: Emission Factors, Product ESG Profiles, Carbon Transactions
  (with **auto emission calculation** from Purchase/Manufacturing/Expense/Fleet
  operations, toggle in Settings), Environmental Goals with progress tracking.
- **Social**: CSR Activities, Employee Participation (approval queue, **evidence
  requirement** business rule), **Diversity Dashboard** (gender & age-group
  distribution charts, department gender mix), **Training Completion** (mandatory
  training programs, per-employee/department/program completion rates, with a
  self-service "Mark Completed" action for employees on their own records).
- **Governance**: ESG Policies, Policy Acknowledgements, Audits, Compliance Issues
  (**mandatory Owner + Due Date**, automatic **overdue flagging** + notification).
- **Gamification**: Challenges (full lifecycle Draft → Active → Under Review →
  Completed, or Archived at any point), Challenge Participation, Badges
  (**auto-award** based on configurable unlock rules — XP threshold, challenge
  count, CSR count), Rewards (**redemption** deducts points & stock), Leaderboards
  (employee & department).
- **Reports**: Environmental / Social / Governance / ESG Summary reports, plus a
  Custom Report Builder with Department / Date Range / Module / Employee /
  Challenge filters and **PDF / CSV / Excel export** (the PDF export is generated
  client-side with a tiny dependency-free PDF writer — no external library).
- **Settings** (Admin only): Departments, Categories, ESG Configuration (all 4 core
  toggles), Notification Settings (with an overdue-check trigger + notification
  feed), User management.
- **Scoring**: Environmental / Social / Governance scores are computed per
  department, rolled up into a Department Total Score, then into a configurable
  weighted Overall ESG Score (default 40/30/30) — exactly following the business
  workflow in the spec.
- **Dashboard**: KPI tiles plus a **polished, dependency-free chart suite** —
  an ESG score donut, a department-ranking bar chart, and a carbon-emissions
  trend line chart, all rendered with the Canvas 2D API (no chart library).

## Core business rules (Section 8 of the spec)

All five are implemented server-side in `lib/logic.js` / `routes/api.js`:

1. **Reward Redemption** — `POST /api/rewardRedemptions` validates stock & point
   balance, deducts points, decrements stock.
2. **Notification System** — in-app notifications for new compliance issues,
   CSR/Challenge approval decisions, and badge unlocks (`/api/notifications`).
3. **Auto Emission Calculation** — `POST /api/business-operations` computes
   `quantity × emissionFactor.co2PerUnit` when the Settings toggle is on.
4. **Evidence Requirement** — CSR/Challenge approvals are rejected server-side if
   proof is missing and evidence is required.
5. **Badge Auto-Award** — checked after every approved CSR/Challenge participation
   against each badge's unlock rule.
6. **Compliance Issue Ownership** — Owner & Due Date are required at creation;
   overdue Open issues are auto-flagged (`POST /api/maintenance/check-overdue`,
   also runs automatically whenever compliance issues are fetched).

## API reference (selected)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/logout` | Sign in / out |
| GET | `/api/auth/me` | Current session's user |
| GET/POST/PUT/DELETE | `/api/users` | Admin: manage accounts |
| GET/POST/PUT/DELETE | `/api/departments`, `/api/categories`, `/api/emissionFactors`, `/api/productEsgProfiles`, `/api/environmentalGoals`, `/api/esgPolicies`, `/api/badges`, `/api/rewards`, `/api/employees`, `/api/trainingPrograms`, `/api/trainingRecords` | Master data CRUD (Admin-only writes) |
| GET/POST | `/api/carbonTransactions` | Carbon transactions |
| POST | `/api/business-operations` | Log a Purchase/Manufacturing/Expense/Fleet op → auto-generates a Carbon Transaction |
| GET/POST | `/api/csrActivities`, `/api/employeeParticipations` | Social module |
| PUT | `/api/employeeParticipations/:id/decision` | Approve/Reject CSR participation (Admin) |
| GET/POST | `/api/challenges`, `/api/challengeParticipations` | Gamification |
| PUT | `/api/challenges/:id/status` | Move a challenge through its lifecycle (Admin) |
| PUT | `/api/challengeParticipations/:id/decision` | Approve/Reject + award XP (Admin) |
| PUT | `/api/trainingRecords/:id/complete` | Mark a training record complete (self or Admin) |
| GET | `/api/diversityMetrics` | Gender/age distribution, department breakdown |
| GET | `/api/trainingCompletion` | Completion rates by program/department/employee |
| POST | `/api/rewardRedemptions` | Redeem a reward |
| GET | `/api/leaderboard?scope=employee\|department` | Leaderboards |
| GET/POST/PUT/DELETE | `/api/policyAcknowledgements`, `/api/audits`, `/api/complianceIssues` | Governance |
| GET/PUT | `/api/config` | ESG configuration toggles & scoring weights (Admin writes) |
| GET | `/api/dashboard` | Executive dashboard payload |
| GET | `/api/scores/overall`, `/api/scores/department/:id` | ESG scoring |
| GET | `/api/reports/environmental\|social\|governance\|esg-summary` | Standard reports |
| POST | `/api/reports/custom` | Custom Report Builder |
| GET | `/api/reports/custom/export?format=csv` | CSV export |
| POST | `/api/maintenance/check-overdue`, `/api/maintenance/reset` | Admin maintenance |

## Notes

- Every collection accepts standard `GET /api/<collection>?field=value` filtering.
- The data layer is a JSON file for portability; for production, swap `lib/db.js`
  for a real database driver — the rest of the app is unaffected.
- Sessions are in-memory and reset on server restart; for a persistent multi-instance
  deployment, swap in a shared session store (e.g. Redis) behind the same `lib/auth.js`
  interface.