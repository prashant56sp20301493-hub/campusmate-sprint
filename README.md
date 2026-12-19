# Campusmate — Integrated Student Campus Assistance Platform

- **Institution** Sahyadri College of Engineering and Management, Adyar, Mangaluru
- **Course and submission** Tech Sprint 2.0, 19 December 2026 at 7:00 PM IST
- **Language** JavaScript and JSX in the active Next.js source
- **Demonstration** Local application with a Firebase emulator target

---

## Product Overview & Problem Statement

Students, hostelers, day scholars, faculty, and visitors on a large multi-floor campus juggle scattered notices, hard-to-find laboratories and offices, uncoordinated Lost & Found posts, informal hostel errand favors, and disconnected academic tools.

**Campusmate** unifies these workflows into a single responsive web platform powered by **Next.js App Router (JavaScript/JSX)**, **React Context**, **Firebase Authentication**, **Firebase Realtime Database**, **Open-Meteo REST API**, and a **Google Gemini + LangChain.js AI Campus Assistant** — while redirecting official grades/attendance securely to **InPulse** without ever collecting InPulse credentials.

The project helps users find campus destinations, share academic information and manage common student workflows with role-based access.

**Original Inspiration:** Evolved from the team's earlier Community Project concept for Sahyadri campus assistance into a fully migrated, cloud-ready Firebase + AI Sprint 2.0 web platform.

---

## Main Features

- **Role-Verified 3-Category Login (`/login`, `/register`):** Student, Faculty & Staff, and Administrator portals with Sahyadri email/USN validation, email verification, Google Sign-In, password reset, and automatic role-mismatch signout.
- **Student Dashboard (`/dashboard`):** Live RTDB summary counts, quick room search, module shortcuts, live weather widget, InPulse redirect card, global header search, and unread notification badge.
- **Academic Resources (`/resources`):** Full RTDB CRUD, filters (branch/semester/type/subject), bookmarks, inline PDF preview (`<iframe>`), **6 bundled original sample PDFs**, atomic download counts, faculty moderation, and safe URL validation (Base64 blocked).
- **Announcements & Personal Reminders (`/announcements`, `/reminders`):** Staff-only announcement publishing with pinning & per-user read tracking; strict per-UID private reminder CRUD with interactive **monthly calendar view**.
- **Lost & Found (`/lost-found`):** LOST/FOUND/RESOLVED board, match suggestions, ownership claims, private participant chat (`chat_lf_*`), phone masking, and safety reporting.
- **6-Floor Campus Navigation & Laboratory Finder (`/navigation`):** The Main Building graph contains **152 nodes, 360 directed edges and 40 labs**. Local software checks sampled 9,772 corridor points. Physical accuracy and release permission for map assets require separate verification.
- **Faculty Directory & Real-Time Availability (`/faculty`, `/faculty-portal`):** Reconciled **156 real faculty (`123` Teaching + `4` Leadership + `29` Supporting)** + 4 isolated demo profiles, mobile `390px` responsive filters, and real-time availability management inside the dedicated **`/faculty-portal`**.
- **Hostel–Day Scholar Assistance (`/hostel-assistance`):** Voluntary errand requests with `runTransaction()` atomic single-helper lock, safety keyword validator, expense/receipt notes (no real payments), and private chat (`chat_ast_*`).
- **My Academics — InPulse (`/academics`):** Safe HTTPS redirect to `https://app.inpulse.education/signin` (zero credential or grade storage).
- **Live Campus Weather (`/api/weather` + Dashboard Widget):** Live Open-Meteo REST API integration (`12.8666°N, 74.9255°E`), 10-minute server cache, hourly & 5-day forecast, refresh, loading/error/stale states, and student tips.
- **Campusmate AI Assistant (`/assistant`, `POST /api/assistant`):** Google Gemini + LangChain.js read-only assistant with 6-floor deterministic Dijkstra route injection, PII redaction, prompt-injection defense, allowlisted source links, rate limiting (`8/min`, `40/day`), light/dark toggle, copy, retry, and server-only `GEMINI_API_KEY`.
- **Notifications (`/notifications`), Profile (`/profile`), Correction Reporting & Admin Console (`/admin`):** Full-page real-time notifications, bio + reauthenticated password change + Google enrollment completion, Admin **Faculty Account Linking**, **Preview / Seed / Remove Demo Only / Restore Sample Data** modal, real campus Dry-Run/Import/Rollback, **6 open source conflicts**, and append-only audit logs.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js `15.5.29` (App Router), React `19`, **JavaScript ES6+ & JSX**, Tailwind CSS `v4`, Lucide Icons |
| State Management | React Context API (`createContext`, `AuthContext.Provider`, `useContext` in `src/context/AuthContext.jsx`) |
| Auth & Database | Firebase Authentication + Firebase Realtime Database (`campusmate-sprint-2`, Spark Free Plan) |
| Server Token Auth | `jose` (RS256 Firebase ID token verification via Google JWKS) + HttpOnly session cookies |
| Public REST API | Open-Meteo Weather API (CC BY 4.0, free, no key required) |
| AI Chatbot | Google Gemini Developer API (`gemini-3.5-flash-lite`) + LangChain.js (`@langchain/google-genai`, `@langchain/core`) + Zod |
| Navigation Algorithm | Custom Dijkstra shortest-path engine with walkable-region & blocked-void geometric validation |
| Testing | Node assert suites, `@firebase/rules-unit-testing` + Firebase Local Emulator, Playwright Chromium |

---

## Repository Structure

```text
Campusmate/
├── src/
│   ├── app/              # Next.js App Router pages & server API routes (/api/*)
│   ├── components/       # Reusable UI (AppShell, ProtectedRoute, CampusWeatherCard, CorrectionModal, BrandLogo)
│   ├── context/          # React AuthContext (createContext, Provider, useContext)
│   └── lib/              # Firebase init, RTDB service, nav graph, campus data, Gemini/LangChain, validators, weather
├── public/
│   └── sample-resources/ # 6 original bundled sample PDFs (public/campus/ excluded from Git until permission)
├── WIREFRAME/            # 14 editable .excalidraw files, PNG exports & combined PDF (retrospective documentation)
├── docs/                 # Audits, checklists, verification reports, performance report & demo guide
├── scripts/              # Pure JS/MJS CLI utilities (import, demo seed, role provisioning)
├── tests/                # Nav geometry, campus data, AI security, demo isolation, RTDB rules & Playwright E2E
├── database.rules.json   # Strict default-deny Firebase Realtime Database security rules
├── README.md
├── PRODUCT-ASSUMPTIONS.md
├── DESIGN-SYSTEM.md
├── .env.example
└── package.json
```

---

## Setup Instructions

1. Use Node.js 24.12 or newer and a JDK supported by the installed Firebase CLI. Install dependencies from the lockfile.
   ```powershell
   npm ci
   ```
2. Copy `.env.example` to `.env.local` and use Firebase Web SDK values for your authorized target. For an isolated fixture, follow the [local emulator setup](docs/FINAL-PRESENTATION-AND-DEMO.md#local-preflight). Keep local environment files out of Git.
3. To enable the live assistant, set the server-side `GEMINI_API_KEY` in `.env.local` and optionally set `GEMINI_MODEL`. The LangChain adapter uses those variables through the server route, without a separate LangChain key.
4. Run the development server and open `http://localhost:3000`. If the port is occupied, use the URL printed by Next.js.
   ```powershell
   npm run dev
   ```
5. For a local production-build check, run the following.
   ```powershell
   npm run lint
   npm run build
   npm run start
   ```
6. Run the applicable local checks.
   ```powershell
   npm run test:auth
   npm run test:rbac
   npm run test:rtdb
   npm run test:nav
   npm run test:campus
   npm run test:assistant
   npm run test:demo
   npx --no-install firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"
   ```

For browser prerequisites, asset constraints, actual check results and outstanding live checks, see the [test report](docs/CODEX-TEST-REPORT.md) and [execution status](docs/SPRINT-EXECUTION-STATUS.md).

---

## Key Architecture Explanations

- **React Context (`src/context/AuthContext.jsx`):** Exposes `user`, `profile`, `loading`, `error`, `registerWithEmail`, `loginWithEmail`, `loginWithGoogle`, `completeGoogleStudentEnrollment`, `updateProfileSettings`, `changePasswordWithReauth`, `resetPassword`, `resendVerificationEmail`, `refreshAuthState`, `logout`, and `getIdToken` to the entire app via `<AuthProvider>` in `src/app/layout.jsx`.
- **Firebase Integration:** Client SDK initializes once in `src/lib/firebase.js` (emulator connection strictly disabled in production). All reads/writes go through `src/lib/rtdb-service.js` under strict `database.rules.json` (root default-deny, UID-isolated `/reminders/{uid}` and `/notifications/{uid}`, staff-only announcements, linked-faculty-only `facultyAvailability`, Base64 blocked).
- **Public REST API (`src/app/api/weather/route.js`):** Server route calls Open-Meteo via `fetch`, caches responses for 10 minutes, falls back to stale cache if upstream is unavailable, and exposes structured hourly/5-day forecasts plus student tips.
- **Gemini + LangChain Chatbot (`src/app/api/assistant/route.js`, `src/lib/gemini-assistant.js`):** Requires valid Firebase Auth + active membership (`401`/`403` otherwise), redacts PII before calling Gemini, injects **deterministic Dijkstra corridor routes** computed server-side, enforces rate limits (`8/min`, `40/day`), and keeps `GEMINI_API_KEY` strictly server-side.
- **Dummy Data:** Clearly labelled `isDemo: true` records (`4` demo faculty `fac_demo_*`, `6` original sample PDFs, `3` announcements, `3` reminders, `3` Lost & Found posts, `2` assistance requests, `1` correction, `3` notifications) isolated from real Sahyadri records (`156` faculty, `98` rooms, `40` labs) with Admin Preview / Seed / Remove Demo Only / Restore controls.

---

## Documentation, Screenshots & Links

- **Product Assumptions Outline (Team-Authored):** [PRODUCT-ASSUMPTIONS.md](PRODUCT-ASSUMPTIONS.md)
- **Design System:** [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)
- **Wireframes (Retrospective):** [WIREFRAME/Campusmate-Wireframes-Combined.pdf](WIREFRAME/Campusmate-Wireframes-Combined.pdf) + 14 editable `.excalidraw` files
- **Official 50-Mark Performance Report:** [docs/TECH-SPRINT-2-PERFORMANCE-REPORT.md](docs/TECH-SPRINT-2-PERFORMANCE-REPORT.md)
- **Feature audit and historical baseline** [Current inventory](docs/CODEX-FEATURE-INVENTORY.md) · [Phase 10C snapshot](docs/FINAL-FEATURE-INVENTORY.md)
- **GitHub Issues & Board Plan:** [docs/GITHUB-ISSUES-AND-BOARD.md](docs/GITHUB-ISSUES-AND-BOARD.md)
- **Onsite Verification Checklist:** [docs/ONSITE-VERIFICATION-CHECKLIST.md](docs/ONSITE-VERIFICATION-CHECKLIST.md)
- **Live Presentation & Demo Guide:** [docs/FINAL-PRESENTATION-AND-DEMO.md](docs/FINAL-PRESENTATION-AND-DEMO.md)
- **Submission evidence** [Submission report](docs/FINAL-SUBMISSION-REPORT.md) · [Contribution report](docs/TEAM-CONTRIBUTIONS.md)

## Team and repository

| Member | GitHub | Personal branch | Responsibility |
| --- | --- | --- | --- |
| Prashant | prashant56sp20301493-hub | `prashant` | Firebase, roles, RTDB, CI and final integration |
| Nagaraj M Pai | NagarajPai21 | `nagaraj` | Navigation, maps, faculty, academic resources and interface |
| Kavan | Kavan111 | `kavan` | Gemini, LangChain, Open-Meteo, student workflows and regression |

The authorized shared repository is [campusmate-sprint](https://github.com/prashant56sp20301493-hub/campusmate-sprint). Use personal branches for independent work and reviewed pull requests into `main`. Verified issue evidence lives under `docs/evidence/`. The [contribution guide](CONTRIBUTING.md) covers setup, verification and reviews.

---

## Limitations & Future Scope
- **Spark Free Plan Boundary:** Direct binary PDF/image cloud uploads require Firebase Blaze billing; verified `https://` URLs and bundled sample PDFs are used instead (Base64 blocked in RTDB).
- **Real Campus Assets:** `public/campus/` photos and floor plans are excluded in `.gitignore` pending institutional publication permission.
- **Physical Data Gaps:** 6 room-label conflicts, missing ME/CE/Robotics/AIML faculty boards, Workshop/Mech-Civil/Annex indoor corridor graphs, and laser-measured meter distances remain open in [docs/ONSITE-VERIFICATION-CHECKLIST.md](docs/ONSITE-VERIFICATION-CHECKLIST.md).
- **Manual Live Checks:** Complete live Google Sign-In popup, Forgot Password inbox click, and live two-account CRUD check before final submission.
