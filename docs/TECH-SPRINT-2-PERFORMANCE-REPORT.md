# Campusmate — Tech Sprint 2.0 Official Performance Report (50 Marks)

**Project Directory:** `C:\Users\Prash\Desktop\Campusmate`  
**Firebase Project:** `campusmate-sprint-2` (Spark Free Plan — `billingEnabled: false`)  
**Language Note:** **Pure JavaScript / JSX** — *explicitly approved by faculty instructor for this project (zero TypeScript source files retained).*  
**Submission Deadline:** 20 December 2026, 11:59 PM IST  
**Audit Date:** 2026-12-19

> **Disclaimer:** Estimated marks below reflect honest, evidence-based readiness against the official rubric. **Actual awarded marks are determined solely by the faculty evaluators.** No test results have been fabricated.

---

## Category 1 — Firebase Authentication + RTDB CRUD (**20 Marks**)

| Requirement | Status | Source File(s) | Evidence / Verification |
| --- | --- | --- | --- |
| Email/password registration (incl. Sahyadri email + USN validation) | **PASS** | `src/app/register/page.jsx`, `src/context/AuthContext.jsx`, `src/lib/validators.js` | Validated in emulator E2E & live registration |
| Email/password login + role-verified 3 tabs + logout | **PASS** | `src/app/login/page.jsx` | Student rejected on Admin tab (`roleCheckInProgressRef`); screenshots `phase10b-login-*.png` |
| Google Sign-In & institutional enrollment completion | **PARTIAL** | `src/context/AuthContext.jsx`, `src/app/profile/ProfileClient.jsx` | Code & UI verified; **live Google popup click pending manual check** |
| Email verification & password reset / reauth password change | **PARTIAL** | `src/context/AuthContext.jsx`, `src/app/profile/ProfileClient.jsx` | Code & emulator verified; **live inbox link click pending manual check** |
| Protected routes (client + server `307 → /login` + RS256 token check) | **PASS** | `src/components/ProtectedRoute.jsx`, `src/lib/firebase-server.js` | Verified live: `/faculty-portal`, `/notifications`, `/profile`, `/admin` return `307 → /login` |
| React Context (`createContext`, `Provider`, `useContext`) | **PASS** | `src/context/AuthContext.jsx`, `src/app/layout.jsx` | Confirmed lines 7, 564, 587 |
| Firebase RTDB CRUD (demonstrated on Reminders + all modules) | **PASS** | `src/lib/rtdb-service.js`, `src/app/reminders/RemindersClient.jsx` | Live reminders seeded & verified; emulator CRUD passed |
| Per-user data isolation & strict security rules | **PASS** | `database.rules.json`, `tests/security-rules.test.mjs` | **12/12** emulator security groups pass; **10/10** live unauth endpoints return `HTTP 401` |

- **Limitations:** Live manual browser checks for Google OAuth popup, password-reset email click, and live two-account CRUD isolation remain pending.
- **Estimated Readiness:** **18–19 / 20** *(reaches full potential once the 3 manual live checks are captured).*

---

## Category 2 — Public REST API (**10 Marks**)

| Requirement | Status | Source File(s) | Evidence / Verification |
| --- | --- | --- | --- |
| Live REST API call via `fetch` (Open-Meteo, no key required) | **PASS** | `src/app/api/weather/route.js`, `src/lib/weather.js` | Verified live `2026-12-19`: `33.6°C \| Mainly clear \| 38% humidity \| 0% rain \| 8.6 km/h wind` |
| Hourly & 5-day forecast + student tips | **PASS** | `src/components/CampusWeatherCard.jsx` | Screenshot `phase10b-dashboard.png`; live JSON returned 6 hourly + 5 daily slots |
| Loading, error, empty/unavailable, stale fallback & refresh/retry | **PASS** | `src/app/api/weather/route.js`, `src/components/CampusWeatherCard.jsx` | 10-minute server cache + `stale` fallback + manual Refresh button |

- **Limitations:** Relies on external Open-Meteo uptime (gracefully cached/stale-fallback handled).
- **Estimated Readiness:** **9.5–10 / 10**.

---

## Category 3 — Gemini + LangChain.js Chatbot (**15 Marks**)

| Requirement | Status | Source File(s) | Evidence / Verification |
| --- | --- | --- | --- |
| Google Gemini + LangChain.js (`ChatGoogleGenerativeAI`) | **PASS** | `src/lib/gemini-assistant.js` | Uses `@langchain/google-genai` + `@langchain/core` (`gemini-3.5-flash-lite`) |
| Server-side API route + secret key protection | **PASS** | `src/app/api/assistant/route.js`, `.env.local` | Key never `NEXT_PUBLIC_`; unauth `POST` returns `HTTP 401`; secret scan clean |
| Grounded campus context + deterministic corridor route injection | **PASS** | `src/lib/assistant-context.js`, `src/lib/navigation-graph.js` | Injects Dijkstra routes across all 6 floors; prevents invented shortcuts |
| Multi-turn chat UI, suggested prompts, copy/clear/new/retry | **PASS** | `src/app/assistant/AssistantClient.jsx` | Screenshot `phase10b-assistant.png`; zero `dangerouslySetInnerHTML` |
| PII redaction, prompt-injection defense, timeout & rate limit | **PASS** | `src/lib/assistant-rate-limit.js`, `tests/assistant-security.test.mjs` | **7/7** automated security checks pass; 20s `AbortController` timeout; `8/min`, `40/day` |

- **Limitations:** External free-tier Gemini API can occasionally return transient `502`/quota limits on rapid bursts (handled safely with Retry UI and `maxRetries: 0`).
- **Estimated Readiness:** **13.5–14.5 / 15**.

---

## Category 4 — UI, Context & Git Practices (**5 Marks**)

| Requirement | Status | Source File(s) | Evidence / Verification |
| --- | --- | --- | --- |
| Pure JS/JSX, Next.js App Router, reusable components, responsive UI | **PASS** | `src/app/`, `src/components/`, `DESIGN-SYSTEM.md` | `0` TS files; `28` routes built; `0px` overflow `320px–1440px` |
| Realistic labelled dummy data + Preview/Seed/Remove/Restore | **PASS** | `src/lib/synthetic-campus-data.js`, `src/app/admin/AdminClient.jsx` | Screenshot `phase10c-admin-demo-preview.png`; `6/6` isolation test pass |
| Meaningful Git commits, PRs & both-student contributions | **NOT VERIFIED** | Independent local repo (`C:/Users/Prash/Desktop/Campusmate`) | Repo initialized on `main` with **0 commits yet** (pending team approval & GitHub usernames) |
| Student-written `PRODUCT-ASSUMPTIONS.md` | **NOT VERIFIED** | `PRODUCT-ASSUMPTIONS.md` | Blank outline prepared — students must author & commit in their own words |

- **Estimated Readiness:** **3 / 5** *(currently — reaches full potential once both students fill `PRODUCT-ASSUMPTIONS.md`, create GitHub repo/Issues/Board, and push genuine commits/PRs).*

---

## Overall Summary

| Category | Max Marks | Estimated Readiness | Status |
| --- | --- | --- | --- |
| Firebase Auth + RTDB CRUD | 20 | 18–19 | **PASS (minor manual checks pending)** |
| Public REST API (Open-Meteo) | 10 | 9.5–10 | **PASS** |
| Gemini + LangChain.js Chatbot | 15 | 13.5–14.5 | **PASS** |
| UI, Context & Git Practices | 5 | 3 | **PARTIAL (GitHub push & team commits pending)** |
| **Total** | **50** | **44–46.5** *(estimate only)* | **Ready for submission once GitHub, docs & Vercel are approved** |

### Remaining Tasks Before Final Submission (20 Dec 2026)
1. Both students complete `PRODUCT-ASSUMPTIONS.md` in their own words.
2. Provide both students' names & GitHub usernames, approve GitHub remote creation & push, and sync Issues + 5-column Project Board (`docs/GITHUB-ISSUES-AND-BOARD.md`).
3. Approve **Vercel** free deployment (confirm institutional permission for `public/campus/` or deploy sanitized demo assets), set env vars, and add Vercel domain to Firebase Authorized Domains.
4. Complete live Google Sign-In popup, Forgot Password inbox click, and two-account RTDB check on the deployed URL.
