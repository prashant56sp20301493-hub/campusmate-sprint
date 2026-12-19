# Security & Privacy Checklist — Campusmate (Tech Sprint 2.0)

---

## 1. Secrets & Authentication Hardening
- [x] **Remove hardcoded JWT signing secret fallback** in `src/lib/auth.ts` (now requires `process.env.SESSION_SECRET` of >= 16 characters at runtime).
- [x] **Remove exposed shared demonstration password** from `src/app/login/page.tsx`, `src/lib/demo-seed.ts`, and `README.md`.
- [x] **Harden `.gitignore`** to exclude `.env`, `.env.*` (except `.env.example`), `*service-account*.json`, `*firebase-adminsdk*.json`, `*.pem`, `*.key`, `storage/`, database dumps, build caches, and the preserved nested `campusmate/` folder.
- [x] **Configure `.env.example` & `.env.local`** with safe template placeholders in `.env.example` and Git-ignored Firebase keys in `.env.local`.
- [x] **Server-Side Firebase ID Token Verification & Role Isolation:** `src/lib/firebase-server.ts` verifies RS256 Firebase ID tokens via Google JWK (`jose`), prevents role self-escalation, assigns `GUEST` to arbitrary Google accounts, and blocks Firebase sessions from legacy PostgreSQL/demo endpoints (`ENABLE_LEGACY_LOCAL_AUTH` disabled by default).
- [ ] **Firebase Admin / Gemini Server Keys:** Ensure `GEMINI_API_KEY` and `FIREBASE_ADMIN_*` variables are only read in Server Components / Route Handlers and never prefixed with `NEXT_PUBLIC_`.

## 2. Workspace & Repository Isolation
- [x] **Independent Git Repository:** Initialized in `C:\Users\Prash\Desktop\Campusmate` on `main` (separate from parent `C:\Users\Prash` and original `C:\Users\Prash\Desktop\PKPN`).
- [x] **Nested Legacy Project Isolation:** Preserved `C:\Users\Prash\Desktop\Campusmate\campusmate` untouched and excluded it from `tsconfig.json`, `eslint.config.mjs`, `next.config.ts` (`outputFileTracingExcludes`), and `.gitignore`.
- [x] **No Remote Push Yet:** No GitHub remote added or pushed pending user authorization.

## 3. Data Privacy & Migration Safety
- [x] **No Real Student Records or Legacy Hashes Migrated:** Legacy PostgreSQL, Prisma, `bcryptjs`, and disk upload dependencies removed cleanly from runtime without migrating real records or password hashes.
- [x] **Firebase RTDB Security Rules Created (`database.rules.json`):** Enforces default-deny root, `$uid` isolation for reminders/bookmarks/reads/notifications, privilege escalation blocks on `memberships/{uid}`, private participant messaging checks, atomic assistance acceptance, and append-only `auditLogs`.
- [x] **Live Firebase RTDB Kept Locked:** Verified live RTDB returns `401 Permission denied` until emulator verification and user approval to publish `database.rules.json`.
- [x] **No Base64 Blobs in RTDB:** `validateSafeExternalOrBundledUrl()` rejects `data:` URLs on academic resources and Lost & Found photos.
- [x] **Emulator Rule Suite Executed (`12/12` Groups Passing):** Eclipse Temurin OpenJDK `21.0.13.102` + `firebase-tools` `15.40.0` + `@firebase/rules-unit-testing` executed `firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"` cleanly (including regression tests for `SUSPENDED` self-reactivation block, resource `downloads` inflation block, and claimant Lost & Found tampering block).
- [x] **Live Rule Publishing Completed (`campusmate-sprint-2`):** Tested `database.rules.json` released to `campusmate-sprint-2-default-rtdb`; unauthenticated reads on `/`, `/campus`, `/users`, `/memberships`, `/reminders`, and `/auditLogs` all return `401 Permission denied`.
- [x] **Production Emulator Guard:** `src/lib/firebase.ts` and `src/lib/firebase-server.ts` reject emulator flags whenever `NODE_ENV === "production"` or outside `localhost`/`127.0.0.1`.
- [x] **Service Account Restored & Temporary Key Revoked:** Original `firebase-adminsdk-fbsvc@campusmate-sprint-2.iam.gserviceaccount.com` (`uniqueId: 103769485186877783595`) restored via `gcloud iam service-accounts undelete`, exact 4 original IAM bindings verified, temporary key `62053e978f01266d381eb44e78b6e5f80046a8ca` permanently deleted (`[]` user-managed keys remaining), and downloaded JSON removed.
- [x] **Billing Disabled (Spark Free Plan):** `gcloud billing projects describe campusmate-sprint-2` confirmed `billingEnabled: false`.
- [ ] **InPulse Boundary (Phase 8):** Redirect only to `https://app.inpulse.education/signin`; never collect credentials or mirror student grades/attendance.
- [x] **Lost & Found Privacy Guard:** 10-digit phone number masking (`hideContactDetails`) preserved in `createLostFoundItem()`.

## 4. Institutional Data & Photograph Authorization (Action Required Before Public Deploy)
The following local assets originate from Sahyadri institutional boards/PDFs and **require explicit institutional permission** before being committed to a public repository or deployed publicly on Vercel:
1. **Campus Photographs (`public/campus/`):**
   - `public/campus/sahyadri-hero.jpg`
   - `public/campus/master-plan.jpg`
   - `public/campus/floors/` (6 indoor floor map images: `ground-floor.jpg` through `fifth-floor.jpg`)
   - `public/campus/facilities/` (20 building, facility, and doorway photographs including `room-010-director-principal.jpg`, `room-011-vice-principal.jpg`, `room-012-health-centre.jpg`, `room-023-stationery.jpg`, `room-213-physics-lab.jpg`, etc.)
   - *Mitigation Applied:* Excluded in `.gitignore` so they remain available locally without accidental public GitHub commit. Replace with approved images or schematic placeholders if deploying publicly without clearance.
2. **Source & Presentation Assets (`source-assets/`, `presentation-assets/`):**
   - `source-assets/Image_to_PDF_20261209_111302.pdf` and `presentation-assets/` (extracted PDF pages, map crops, screenshots) — excluded in `.gitignore` and `outputFileTracingExcludes`.
3. **Faculty Directory (`src/lib/sahyadri-seed-data.ts`):**
   - Contains real Sahyadri leadership, HOD, coordinator, faculty, and supporting staff names/designations extracted from department boards. Confirm institutional permission before seeding into a public Firebase RTDB instance; otherwise seed synthetic demonstration faculty records only.
