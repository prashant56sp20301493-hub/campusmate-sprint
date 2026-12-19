# GitHub Issues & Project Board Plan — Campusmate Sprint 2.0

> **Honesty Note:** Provide the exact names and GitHub usernames of both team members before creating real GitHub Issues, assigning owners, or pushing branches/PRs. No team contributions, commits, or PR history have been fabricated.

---

## Team Members
- **Prashant** — `@prashant56sp20301493-hub` (Owner)
- **Nagaraj M Pai** — `@NagarajPai21` (Collaborator)
- **Kavan** — `@Kavan111` (Collaborator)

---

## Project Board Columns
`Backlog` → `To Do` → `In Progress` → `Testing` → `Done`

| Column | Current Issues |
| --- | --- |
| **Backlog** | #18, #19 |
| **To Do** | #15, #16, #17, #20 |
| **In Progress** | *(empty — ready for final PRs)* |
| **Testing** | #12, #13, #14 |
| **Done** *(to be synced after repo creation)* | #1–#11 |

---

## Issue Specifications

### #1 — Pure JavaScript/JSX Conversion & Config Cleanup
- **Description:** Migrate application source and scripts from TypeScript to faculty-approved pure JavaScript/JSX (`jsconfig.json`, `next.config.mjs`, ESLint).
- **Expected Outcome:** Zero `.ts`/`.tsx` files in `src/` and `scripts/`; clean `npm run lint` and `npm run build`.
- **Acceptance Criteria:** `0` TS files; `28` routes build cleanly; `0` ESLint errors.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #2 — Firebase Authentication & React AuthContext
- **Description:** Implement Email/Password auth, Google Sign-In, email verification, password reset, `createContext`/`Provider`/`useContext`, protected routes, and HttpOnly cookie session sync.
- **Expected Outcome:** Reliable session persistence and server-side RS256 ID token verification.
- **Acceptance Criteria:** Unauthenticated routes redirect `307 → /login`; `/api/assistant` returns `401`.
- **Priority:** Critical | **Assigned:** `<Student A / B>` | **Status:** Done

### #3 — Three-Category Role-Verified Login
- **Description:** Redesign `/login` with Student, Faculty & Staff, and Administrator tabs with strict role-mismatch auto-signout.
- **Expected Outcome:** UI tab never grants privileges; Admin tab hides Google Sign-In and self-registration.
- **Acceptance Criteria:** Student login on Admin tab displays security error and signs out.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #4 — Firebase Realtime Database & Security Rules
- **Description:** Implement RTDB architecture, per-UID isolation, role guards, validation, and default-deny root rules (`database.rules.json`).
- **Expected Outcome:** Zero unauthenticated access; Student A isolated from Student B.
- **Acceptance Criteria:** Live endpoints return `HTTP 401`; emulator suite passes `12/12`.
- **Priority:** Critical | **Assigned:** `<Student A / B>` | **Status:** Done

### #5 — Personal Reminders Full CRUD & Calendar View
- **Description:** Full create/read/update/complete/delete workflow isolated under `/reminders/{uid}` with monthly calendar view.
- **Expected Outcome:** Changes persist across reload and logout/login.
- **Acceptance Criteria:** Verified CRUD & cross-user denial in RTDB rules and UI.
- **Priority:** Critical | **Assigned:** `<Student A / B>` | **Status:** Done

### #6 — Six-Floor Corridor-Validated Campus Navigation
- **Description:** Map Ground–Fifth floor plans (incl. Workshop insets) with exact aspect ratio SVG, walkable corridor polygons, 152 nodes, 360 edges, and Outdoor Master Plan walkways.
- **Expected Outcome:** Zero wall/courtyard shortcuts across all 6 floors.
- **Acceptance Criteria:** `npm run test:nav` passes `8/8` (`9,772` sample points, `0` violations).
- **Priority:** Critical | **Assigned:** `<Student A / B>` | **Status:** Done

### #7 — Laboratory Finder & Source Conflict Queue
- **Description:** Searchable 40-lab directory with Department, Floor, Building, Clear Filters, photos, corridor directions, and honest conflict badges.
- **Expected Outcome:** 6 source conflicts flagged in `/admin` review queue.
- **Acceptance Criteria:** `npm run test:campus` passes `7/7`.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #8 — Faculty Directory, Reconciled Counts & Real-Time Availability
- **Description:** Display 156 real faculty (`123` Teaching + `4` Leadership + `29` Supporting) + 4 isolated demo profiles with live RTDB availability updates.
- **Expected Outcome:** Mobile `390px` `0px` overflow; linked staff publish live status; zero fake statuses on real staff.
- **Acceptance Criteria:** Live Faculty → Student `"In Laboratory"` sync verified.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #9 — Open-Meteo Public REST API Weather Integration
- **Description:** Fetch live Sahyadri Campus weather via `/api/weather` with 10m cache, hourly/5-day forecast, loading/error/stale states, refresh, and student tips.
- **Expected Outcome:** Live temperature, humidity, rain probability, wind speed rendered on `/dashboard`.
- **Acceptance Criteria:** `GET /api/weather` returns live JSON `HTTP 200`.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #10 — Gemini + LangChain.js AI Campus Assistant
- **Description:** Server-side `POST /api/assistant` with `ChatGoogleGenerativeAI`, 6-floor deterministic route injection, PII redaction, prompt-injection defense, and rate limiting (`8/min`, `40/day`).
- **Expected Outcome:** Grounded answers, multi-turn history, allowlisted source links, server-only `GEMINI_API_KEY`.
- **Acceptance Criteria:** `npm run test:assistant` passes `7/7`; unauthenticated returns `401`.
- **Priority:** Critical | **Assigned:** `<Student A / B>` | **Status:** Done

### #11 — Dedicated /faculty-portal, /notifications, /profile & Demo Modal
- **Description:** Complete Phase 10C features: `/faculty-portal`, `/notifications`, `/profile` bio + reauth password change + Google enrollment form, Admin Faculty Account Linking, and Sample Data Preview modal.
- **Expected Outcome:** Zero missing software features (`0 ❌`).
- **Acceptance Criteria:** `tests/e2e-phase10c.mjs` passes with screenshots.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Done

### #12 — Retrospective Wireframes & Design System
- **Description:** Export 14 editable `.excalidraw` files, PNGs, combined PDF (`WIREFRAME/`), and `DESIGN-SYSTEM.md`.
- **Expected Outcome:** Accurate visual documentation of working application.
- **Acceptance Criteria:** All 14 screens present and clearly labelled retrospective.
- **Priority:** Medium | **Assigned:** `<Student A / B>` | **Status:** Testing

### #13 — Live Google Sign-In & Email Inbox Verification
- **Description:** Manually complete Google Sign-In popup, Forgot Password link click, and email verification link on live `campusmate-sprint-2`.
- **Expected Outcome:** Confirmed live end-to-end authentication flow.
- **Acceptance Criteria:** Screenshots/notes recorded without exposing credentials.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Testing

### #14 — Live Two-Account Data Isolation Check
- **Description:** Sign in with two separate live test student accounts and confirm Student B cannot read/edit Student A's reminders.
- **Expected Outcome:** Confirmed live RBAC & UID isolation matching emulator results.
- **Acceptance Criteria:** Zero cross-user leakage observed.
- **Priority:** High | **Assigned:** `<Student A / B>` | **Status:** Testing

### #15 — Complete Student-Written PRODUCT-ASSUMPTIONS.md
- **Description:** Both team members replace placeholders in `PRODUCT-ASSUMPTIONS.md` with their own authentic reasoning.
- **Expected Outcome:** Genuine student-authored product assumptions committed to GitHub.
- **Acceptance Criteria:** Zero `TODO` placeholders remaining.
- **Priority:** Critical | **Assigned:** `<Student A & B>` | **Status:** To Do

### #16 — Authorize GitHub Repository Creation & Initial Push
- **Description:** Review `.gitignore` and secret scan, then create remote repo and push `main` using clean team branches/PRs for remaining edits.
- **Expected Outcome:** Public/accessible GitHub repo with zero leaked secrets.
- **Acceptance Criteria:** `.env.local` and keys absent from GitHub history.
- **Priority:** Critical | **Assigned:** `<Student A & B>` | **Status:** To Do

### #17 — Free-Tier Cloud Deployment (Vercel) & Authorized Domains
- **Description:** Deploy sanitized/approved Campusmate build to Vercel free Hobby plan, configure env vars, and add Vercel domain to Firebase Authorized Domains.
- **Expected Outcome:** Live HTTPS deployment URL tested across desktop & mobile.
- **Acceptance Criteria:** Zero billing enabled; live checks pass.
- **Priority:** Critical | **Assigned:** `<Student A & B>` | **Status:** To Do

### #18 — Onsite Campus Verification & Conflict Resolution
- **Description:** Physically verify the 6 flagged room conflicts, missing ME/CE/Robotics/AIML boards, and real campus distances.
- **Expected Outcome:** Resolved conflict entries in `/admin`.
- **Acceptance Criteria:** Checklist items signed off in `docs/ONSITE-VERIFICATION-CHECKLIST.md`.
- **Priority:** Low | **Assigned:** `<Student A / B>` | **Status:** Backlog

### #19 — Workshop, Mech/Civil & Annex Indoor Corridor Mapping
- **Description:** Survey and digitize interior corridors and stairs for additional blocks beyond Main Building.
- **Expected Outcome:** Expanded `FLOOR_GEOMETRY` and verified edges.
- **Acceptance Criteria:** `npm run test:nav` passes `0` violations on new blocks.
- **Priority:** Low | **Assigned:** `<Student A / B>` | **Status:** Backlog

### #20 — Final Two-Student Live Demo Rehearsal
- **Description:** Rehearse the 5–7 minute live demo sequence covering Auth, RTDB CRUD, Weather, Gemini AI, Navigation, Faculty Portal, and Admin Console.
- **Expected Outcome:** Smooth joint presentation before 20 December 2026 deadline.
- **Acceptance Criteria:** Both students can explain architecture and live demo their assigned sections.
- **Priority:** High | **Assigned:** `<Student A & B>` | **Status:** To Do

---

## Clean Branch & Pull Request Workflow (For Remaining Work)
```powershell
git checkout -b docs/product-assumptions
# Both students edit PRODUCT-ASSUMPTIONS.md in their own words
git add PRODUCT-ASSUMPTIONS.md
git commit -m "docs: add team-written product assumptions"
git push -u origin docs/product-assumptions
# Open PR on GitHub -> review -> merge into main
```
