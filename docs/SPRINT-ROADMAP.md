# Campusmate — Tech Sprint 2.0 Roadmap

This roadmap tracks the migration of Campusmate from the local Community Project prototype (PostgreSQL + Prisma + custom JWT) to a serverless, zero-cost Firebase + Vercel architecture with new Sprint 2.0 features.

---

## Step 1: Verify Existing Project & Environment (Completed)
- Confirmed copied PKPN project at `C:\Users\Prash\Desktop\Campusmate`.
- Identified parent Git repository conflict (`C:\Users\Prash`) and older nested `campusmate/` + `.dist/` artifacts.
- Audited existing stack, implemented features, missing Sprint 2.0 requirements, and security/privacy concerns.

## Step 2: Safe Workspace Cleanup, Security Prep & Independent Git Init (Completed)
- Excluded nested `campusmate/`, `.dist/`, `storage/`, `presentation-assets/`, and `source-assets/` from `tsconfig.json`, `eslint.config.mjs`, and `next.config.ts` (`outputFileTracingExcludes`).
- Hardened `.gitignore` and initialized an independent Git repository on `main` inside `C:\Users\Prash\Desktop\Campusmate`.
- Removed hardcoded JWT secret fallback (`src/lib/auth.ts`) and exposed demo password (`src/app/login/page.tsx`, `src/lib/demo-seed.ts`).
- Rebranded application UI, metadata, and `package.json` from `CampusConnect` to `Campusmate`.

## Phase 5: Firebase Configuration, Authentication & React Context (Completed)
- Configured `.env.local` for Firebase project `campusmate-sprint-2` (Singapore RTDB, Spark free tier) and installed modular `firebase` SDK (`^13.5.1`).
- Created `src/lib/firebase.ts`, `src/lib/firebase-server.ts`, `src/context/AuthContext.tsx`, `src/components/ProtectedRoute.tsx`, and `/api/auth/session`.

## Phase 6: Firebase Realtime Database, Full CRUD & Existing Feature Migration (Completed)
- Created `database.rules.json`, `firebase.json`, `tests/security-rules.test.mjs`, and `scripts/set-firebase-role.mjs`.
- Implemented typed Firebase RTDB CRUD & real-time listener layer in `src/lib/rtdb-service.ts` and `src/types/campus.ts`.
- Replaced `localStorage` enrollment with persistent RTDB `/users/{uid}` and protected `/memberships/{uid}` records.
- Migrated Dashboard, Academic Resources (bundled sample PDFs + verified `https://` links + faculty approval), Announcements, Reminders, Lost & Found (atomic claims + private chat), Campus Navigation & Laboratory Finder (synthetic SVG schematics + Dijkstra), Faculty Directory & Availability, Hostel–Day Scholar Assistance (atomic acceptance + agreed expenses), Correction Reporting, Content Moderation, Notifications, Global Search, and Admin Console.
- Removed `@prisma/client`, `prisma`, `bcryptjs`, `@types/bcryptjs`, legacy Prisma API routes, and local disk `storage.ts` runtime dependencies (`npm run dev` runs with zero PostgreSQL or Docker).

## Phase 6B: Firebase Security Testing, Auth/RTDB Emulator & Browser Verification (Completed)
- Installed Eclipse Temurin OpenJDK `21.0.13.102` (preserving existing Java 8 JRE), project-local `firebase-tools` (`15.40.0`) & `@firebase/rules-unit-testing`, and Playwright Chromium (`159.0.8154.6`).
- Hardened `database.rules.json` (strict `isActiveMember` institutional gating, controlled `skipVerificationEmail` `GUEST`/`PENDING_ENROLLMENT` isolation, requester self-accept/tampering lock on `/assistance`, `chat_lf_`/`chat_ast_` private messaging prefixes, admin `/users` listing rule, and download validation).
- Passed all **11/11** Firebase RTDB Emulator security rule test groups (`tests/security-rules.test.mjs`).
- Passed full **Playwright + Firebase Auth/RTDB Emulator E2E suite** (`tests/e2e-emulator.mjs`) covering registration, login, role isolation, profile persistence, full module CRUD, real-time chat re-subscription fixes, idempotent demo seeding, and zero horizontal overflow (`1440px`, `768px`, `390px`, `320px`).
- Created [FIREBASE-ACTIVATION-GUIDE.md](FIREBASE-ACTIVATION-GUIDE.md) with live rules publication, initial Admin provisioning, and idempotent demo seeding instructions (live RTDB kept locked until user approval).

## Phase 7: Live Firebase Activation, Admin Provisioning & Incident Recovery (In Progress — Manual Browser Checks Pending)
- Hardened emulator guards (`NODE_ENV !== "production"` + localhost origin check) in `src/lib/firebase.ts` and `src/lib/firebase-server.ts`.
- Tightened `database.rules.json` (blocked `SUSPENDED` self-reactivation, locked `downloads` inflation on student create/edit, locked Lost & Found claimant fields, allowed verified `@sahyadri.edu.in` Google `GUEST -> VERIFIED_STUDENT` enrollment, tightened notification validation) and expanded `tests/security-rules.test.mjs` to **12/12** passing groups.
- Published tested `database.rules.json` to live `campusmate-sprint-2-default-rtdb` (`401 Permission denied` verified on all unauthenticated paths; `billingEnabled: false`, Spark free tier confirmed).
- Updated `scripts/set-firebase-role.mjs` for `firebase-admin` v13 modular ESM imports, UTF-8 BOM handling, and clean teardown; provisioned initial Admin (`<ADMIN_UID>`, `claimRole=ADMIN`, `membershipStatus=STAFF`, `approvedBy=cli-operator`).
- Recovered accidentally deleted `firebase-adminsdk-fbsvc@campusmate-sprint-2.iam.gserviceaccount.com` (`uniqueId: 103769485186877783595`) via `gcloud iam service-accounts undelete`, restored its exact 4 original IAM bindings, permanently revoked temporary key `62053e978f01266d381eb44e78b6e5f80046a8ca` (`[]` user-managed keys remaining), and deleted the downloaded JSON file.
- Re-verified `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:rules` (12/12), and `tests/e2e-emulator.mjs` (21/21, `overflowIssues: []`).
- Pending interactive browser verification by user: Admin `/admin` login & demo seeding, live Google Sign-In, live Sahyadri registration + inbox verification + forgot password, and live two-account CRUD check.

## Phase 8: External REST API Integration (Completed)
- **My Academics (InPulse Redirect):** Added `/academics` route, sidebar navigation link, and `/dashboard` card redirecting safely to `https://app.inpulse.education/signin` with strict hostname validation and explicit credential/data privacy boundary.
- **Live Campus Weather (Open-Meteo REST API):** Verified non-commercial free-tier terms (CC BY 4.0, `10,000/day`, `5,000/hr`, `600/min`, no API key); implemented cached `/api/weather` (10m TTL + 30s refresh cooldown + offline fallback) and responsive `CampusWeatherCard` on `/dashboard`.
- **Verification:** Passed live `/api/weather` fetch & caching, live `/academics` & `/reminders` CRUD checks on production server (`http://localhost:3000`), `typecheck`, `lint`, `build` (24 routes), `npm run test:rules` (12/12), and `tests/e2e-emulator.mjs` (23/23, zero overflow at `1440px`/`768px`/`390px`/`320px`). See [PHASE-8-VERIFICATION.md](PHASE-8-VERIFICATION.md).

## Phase 9: AI Campus Assistant — Campusmate AI (Completed & Live-Verified)
- **LangChain + Gemini Backend:** Installed `@langchain/google-genai` (`2.3.11`), `@langchain/core` (`1.5.6`), and `zod` (`4.6.7`). Created server-only `src/lib/assistant-context.ts`, `src/lib/assistant-rate-limit.ts`, `src/lib/gemini-assistant.ts`, and protected `/api/assistant` (`GET` status, `POST` chat).
- **Security & Privacy:** Firebase ID token auth (`401`), active membership/role gating (`403`), `16 KB` body limit (`413`), client `"system"` role disallowed, sliding-window rate limit (`8/min`, `40/day`), automatic PII redaction before external API calls, allowlisted source links, read-only guarantee, and explicit AI Privacy Notice.
- **Chat UI & Navigation:** Created responsive `/assistant` page (`AssistantClient.tsx`) with light/dark mode toggle, suggested campus prompts, typing indicator, copy/new/clear chat, error/retry, safe React Markdown rendering, and sidebar/mobile/dashboard links.
- **Live Verification:** Confirmed `gemini-3.5-flash-lite` active via `/v1beta/models` (`HTTP 200`); passed **8/8** live Gemini + LangChain checks (directions, faculty cabin/no fabricated availability, multi-turn continuity, unknown-info refusal, prompt-injection refusal, PII redaction, invalid-key handling, quota classification), **7/7** unit/security tests, **12/12** RTDB rules, **24/24** Playwright E2E checks, and **26-route** production build. See [AI-ASSISTANT.md](AI-ASSISTANT.md) and [PHASE-9-VERIFICATION.md](PHASE-9-VERIFICATION.md).

## Phase 10: Real Sahyadri Campus Data Integration (Completed & Live-Verified)
- **49-Page PDF Extraction:** Visually inspected all 49 pages of `college map.pdf` and extracted missing real door/department photographs locally into `.gitignore`d `public/campus/facilities/`.
- **Real Dataset (`src/lib/real-campus-data.ts`):** `17` buildings/zones, `6` floors (`4` real plan photos; `3rd` & `4th` unmapped list-only), `98` rooms (unique `BUILDING_FLOOR_ROOM` IDs with leading zeros preserved), `40` labs & CoEs, `11` departments, `48` nav nodes / `112` edges, `127` teaching/leadership faculty + `29` supporting staff, and `6` explicit source conflicts (`502`, `505`, `401A`/`406`, `403`/`B301`, `214`, wall-plan drift).
- **Live Firebase Import & Verification:** Executed dry-run + 2× idempotent import to live `campusmate-sprint-2` via `scripts/import-real-campus-cli.ts` (`billingEnabled: false`); verified exact live counts, byte-for-byte preservation of `users` (`3`) & `memberships` (`4`), `401` unauthenticated RTDB lock, `30` live campus images (`HTTP 200`), **7/7** live Gemini grounding checks, `12/12` RTDB rules, isolated Playwright E2E + desktop/mobile screenshots (`0px` overflow), `typecheck`, `lint`, and production build. See [REAL-CAMPUS-DATA.md](REAL-CAMPUS-DATA.md).
- **Next (Phase 11 — Not Started):** Remaining interactive Phase 7 checks (Google Sign-In popup, Forgot Password inbox, two-account live CRUD) and authorized GitHub/Vercel deployment (after resolving `.gitignore` handling for `public/campus/`).
