# Testing Checklist — Campusmate (Tech Sprint 2.0 — Phase 6B)

> **Policy:** Every `[x]` below reflects checks directly executed and observed passing after the latest code changes. Live Google OAuth popup testing and live cloud Firebase publication remain `[ ]` pending user approval.

---

## 1. Environment & Testing Tooling
- [x] Eclipse Temurin OpenJDK `21.0.13.102` installed without removing existing Java 8 JRE (`C:\Program Files\Java\jre1.8.0_513`).
- [x] Project-local `firebase-tools` (`15.40.0`) and `@firebase/rules-unit-testing` installed in `devDependencies`.
- [x] Playwright Chromium (`Chrome for Testing 159.0.8154.6`, build `1255`) installed and executable.

## 2. Static, Dependency & Build Verification
- [x] `npm run typecheck` passes with `0` errors.
- [x] `npm run lint` passes with `0` errors (`0` warnings after cleanup).
- [x] `npm run build` succeeds (Next.js `15.5.29`, 22 routes generated with zero PostgreSQL, Prisma, Docker, or local disk upload runtime dependencies).
- [x] Zero `@prisma/client`, `bcryptjs`, `lib/prisma`, or `lib/storage` references remain in `src/`.
- [x] Live Firebase RTDB (`campusmate-sprint-2`) confirmed locked (`401 Permission denied`).

## 3. Firebase RTDB Security Rules Emulator Suite (`npm run test:rules`)
Executed via `firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"`:
- [x] Unauthenticated reads rejected on root `/`, `/campus`, and `/reminders`.
- [x] Guest and unverified `skipVerificationEmail` (`PENDING_ENROLLMENT`) accounts denied institutional reads and writes.
- [x] Privilege escalation and self-approval (`ADMIN`, `FACULTY`, `VERIFIED_STUDENT`, `DEMO_APPROVED`) rejected across all user/guest roles.
- [x] Administrator membership approval (`DEMO_APPROVED`) and `FACULTY` role provisioning succeed.
- [x] Student A full CRUD on own `/reminders/{uid}` succeeds; Student B cross-user read/update/delete denied.
- [x] Students denied publishing `/announcements`; Faculty succeeds.
- [x] `/resources` rejects `data:` Base64 URLs and self-approval; Faculty approves; owner-only delete enforced.
- [x] Only linked `FACULTY` or `ADMIN` can update `/facultyAvailability/{facultyId}`.
- [x] `/lostFoundClaims`, `chat_lf_` private messages, and invalid item state transitions enforced.
- [x] `/assistance` prevents double-accept, blocks requester self-accept, and isolates `chat_ast_` private messages.
- [x] `/auditLogs` enforced append-only for `ADMIN`; invalid/oversized inputs rejected (`11/11` test groups passed).

## 4. Playwright + Firebase Auth & RTDB Emulator Browser E2E (`tests/e2e-emulator.mjs`)
Executed via `firebase emulators:exec --project campusmate-sprint-2 --only auth,database "node tests/e2e-emulator.mjs"`:
- [x] Unauthenticated visits to `/dashboard`, `/resources`, `/reminders`, `/admin` redirect `307 -> /login`.
- [x] Invalid email/password login shows friendly UI error message.
- [x] Controlled demo registration (`skipVerificationEmail`) persists `GUEST`/`PENDING_ENROLLMENT` and remains gated from `/dashboard` until `ADMIN` approves `DEMO_APPROVED`.
- [x] Admin idempotent synthetic demo seeding populates deterministic records across modules without duplicates (`3` announcements verified across 2 consecutive seeds).
- [x] Student A profile edits (`Hostel Block`) persist across reload, sign-out, and re-login.
- [x] Personal Reminders full CRUD (Create, Read, Update, Reload persistence, Delete, Reload verification) verified.
- [x] Academic Resources seeded catalog, bundled PDF (`/sample-resources/demo-ds-module1-trees-graphs.pdf` HTTP `200`), student upload (`PENDING`), and Faculty review verified.
- [x] Announcements student read-only restriction and Correction Reporting modal verified.
- [x] Campus Navigation & Lab Finder (`/navigation`) and Faculty Directory + live Faculty Availability (`/faculty`) verified.
- [x] Lost & Found post + claim + private chat (`chat_lf_*`) and Hostel Assistance create + accept (`Accept & Help Voluntarily`) + private chat (`chat_ast_*`) verified across Student A and Student B sessions.
- [x] Global header Search and Notifications dropdown verified.
- [x] Forgot Password reset trigger verified against Firebase Auth Emulator.
- [x] Mobile & desktop responsiveness verified with `0px` horizontal overflow (`<= 2px` threshold) across `1440px`, `768px`, `390px`, and `320px` on `/`, `/login`, `/dashboard`, `/resources`, `/announcements`, `/reminders`, `/lost-found`, `/navigation`, `/faculty`, `/hostel-assistance`, `/profile`.

## 5. Phase 7 Live Firebase Activation & Manual Browser Checks
- [x] Publish reviewed [database.rules.json](file:///c:/Users/Prash/Desktop/Campusmate/database.rules.json) to live `campusmate-sprint-2` RTDB (unauthenticated reads return `401`).
- [x] Provision initial Admin (`<ADMIN_UID>`: `claimRole=ADMIN`, `membershipStatus=STAFF`), restore original Admin SDK SA, revoke the temporary key, and confirm `billingEnabled: false`.
- [x] Re-run `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:rules` (`12/12` groups), and `tests/e2e-emulator.mjs` (`21/21` assertions, `overflowIssues: []`).
- [ ] Interactive **Admin login (`/admin`)** and **Seed Synthetic Demo Data** click on live `campusmate-sprint-2` (verify idempotency across 2 clicks).
- [ ] Interactive **Continue with Google** browser popup sign-in against live Google OAuth (verifying arbitrary Gmail stays `GUEST` / `PENDING_ENROLLMENT` until enrollment).
- [ ] Interactive Sahyadri inbox email verification link & **Forgot password?** test using a controlled real email address.
- [ ] Live two-account CRUD & cross-user isolation verification on `campusmate-sprint-2`.

## 6. Phase 8 External REST API Checks
- [x] **My Academics (InPulse)** external redirect (`https://app.inpulse.education/signin`, `target="_blank"`, `rel="noopener noreferrer"`, privacy boundary) verified on `/academics` and `/dashboard`.
- [x] **Campus Weather** Open-Meteo REST API (`/api/weather` 10m cache, 30s refresh cooldown, live fetch, error/retry UI, CC BY 4.0 attribution) verified on `/dashboard` and HTTP checks.
- [x] `npm run typecheck`, `npm run lint`, `npm run build` (24 routes), and `tests/e2e-emulator.mjs` (`23/23`, `overflowIssues: []` across `1440px`/`768px`/`390px`/`320px`) passed.

## 7. Upcoming Phase 9 Checks
- [ ] **AI Campus Assistant** Google Gemini + LangChain integration.
