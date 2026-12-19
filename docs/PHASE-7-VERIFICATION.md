# Campusmate — Phase 7 Verification Report

**Firebase Project:** `campusmate-sprint-2` (`795057725401`)  
**RTDB Instance:** `https://campusmate-sprint-2-default-rtdb.asia-southeast1.firebasedatabase.app`  
**Billing / Plan:** Firebase Spark (Free Tier) — verified `billingEnabled: false`, `billingAccountName: ""`  
**Status:** Live Firebase activated, original service account restored, temporary key revoked & deleted, all automated checks passing; **manual interactive browser checks remain pending user execution.**

---

## 1. Activation & Incident Recovery Summary

1. **Pre-Activation Hardening:**
   - Guarded emulator hooks in [src/lib/firebase.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/firebase.ts) and [src/lib/firebase-server.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/firebase-server.ts) with `NODE_ENV !== "production"` (and `localhost`/`127.0.0.1` origin check on the client).
   - Tightened [database.rules.json](file:///c:/Users/Prash/Desktop/Campusmate/database.rules.json) against `SUSPENDED` self-reactivation, `approvedBy`/`createdAt` tampering, student resource `downloads` inflation, Lost & Found claimant field tampering, and oversized notification payloads.
   - Allowed verified `@sahyadri.edu.in` Google Sign-In users (`GUEST` + `PENDING_ENROLLMENT`) to enroll as `STUDENT` (`VERIFIED_STUDENT`) only with matching verified email and valid USN (`AuthContext.tsx`).
2. **Rules Publication:**
   - Published verified `database.rules.json` only (`npx firebase deploy --only database --project campusmate-sprint-2`); original rules were backed up by user to Desktop `firebase.txt`.
   - Verified unauthenticated HTTP reads to `/`, `/campus`, `/users`, `/memberships`, `/reminders`, and `/auditLogs` all return **`401 Permission denied`**.
3. **Administrator Provisioning:**
   - Updated [scripts/set-firebase-role.mjs](file:///c:/Users/Prash/Desktop/Campusmate/scripts/set-firebase-role.mjs) for `firebase-admin` v13 modular ESM imports, UTF-8 BOM handling, and clean `deleteApp` teardown.
   - Assigned `claimRole=ADMIN` and RTDB `/memberships/<ADMIN_UID>` (`role: "ADMIN"`, `membershipStatus: "STAFF"`, `approvedBy: "cli-operator"`).
   - Uninstalled temporary `firebase-admin` (`package.json` and `package-lock.json` unchanged).
4. **Service Account Recovery & Key Revocation:**
   - Identified deleted account numeric ID `103769485186877783595` from `gcloud projects get-iam-policy campusmate-sprint-2`.
   - Restored the **exact original** `firebase-adminsdk-fbsvc@campusmate-sprint-2.iam.gserviceaccount.com` via `gcloud iam service-accounts undelete 103769485186877783595 --project=campusmate-sprint-2` (no replacement created).
   - Re-bound its exact 4 original IAM roles with zero extra privileges: `roles/firebase.sdkAdminServiceAgent`, `roles/firebaseauth.admin`, `roles/firebasedatabase.admin`, `roles/iam.serviceAccountTokenCreator`.
   - Permanently revoked temporary key `62053e978f01266d381eb44e78b6e5f80046a8ca` (recheck confirmed `[]` user-managed keys remaining).
   - Deleted `C:\Users\Prash\Downloads\campusmate-sprint-2-firebase-adminsdk-fbsvc-62053e978f.json` (`Test-Path` = `False`).

---

## 2. PASS / FAIL Verification Matrix

| Check | Result | Observed Evidence |
| :--- | :--- | :--- |
| Working directory & Git root | **PASS** | `C:\Users\Prash\Desktop\Campusmate`; `.env` & `.env.local` ignored by `.gitignore` |
| Billing / Spark free tier | **PASS** | `gcloud billing projects describe campusmate-sprint-2`: `billingEnabled: false` |
| RTDB rules published (`database` only) | **PASS** | `campusmate-sprint-2-default-rtdb` released; no hosting/functions deployed |
| Live unauthenticated RTDB lock | **PASS** | `/`, `/campus`, `/users`, `/memberships`, `/reminders`, `/auditLogs` all return `401` |
| Original Admin SDK SA restored | **PASS** | `uniqueId: 103769485186877783595`; exact 4 original IAM roles restored |
| Temporary private key revoked & deleted | **PASS** | `keys list --managed-by=user` returned `[]`; Downloads JSON removed |
| Admin claim & RTDB membership | **PASS** | `claimRole=ADMIN`, `membershipStatus=STAFF`, `approvedBy=cli-operator` |
| Live Next.js routes (`http://127.0.0.1:3000`) | **PASS** | Public routes + sample PDF return `200`; all 10 protected routes return `307`; unauth `/api/auth/session` returns `401` |
| `npm run typecheck` | **PASS** | `0` errors |
| `npm run lint` | **PASS** | `0` errors, `0` warnings |
| `npm run build` | **PASS** | Next.js `15.5.29` built 24 routes cleanly |
| RTDB emulator rules suite (`npm run test:rules`) | **PASS (12/12)** | All 12 test groups passed on `demo-campusmate` |
| Playwright + Auth/RTDB emulator E2E | **PASS (23/23)** | `E2E_EMULATOR_SUMMARY: {"status":"PASSED","overflowIssues":[]}` across `1440px`, `768px`, `390px`, `320px` |
| Live student signup + inbox verification | **PASS** | Verified live institutional student account (`<verified-student-test-email>`, `<TEST_USN>`) active as `STUDENT • VERIFIED_STUDENT` with no verification banner |
| Live RBAC non-admin `/admin` redirect | **PASS** | Navigating to `/admin` as verified student account redirected cleanly back to `/dashboard` |
| Live student Reminders CRUD (`campusmate-sprint-2`) | **PASS** | Created, reloaded (persisted), edited, reloaded (persisted), deleted, and reloaded (removed) with zero console errors |
| Live Admin `/login` -> `/admin` & demo seeding | **PENDING MANUAL** | Browser is signed out on `/login` ready for Administrator login (`<admin-email-redacted>`) and clicking **Seed Synthetic Demo Data** |
| Live Google Sign-In popup (`GUEST` / eligible) | **PENDING MANUAL** | Requires interactive Google OAuth in user's browser |
| Live Forgot Password inbox reset | **PENDING MANUAL** | Verified in Auth emulator; live inbox click not yet executed interactively |
| Live two-account CRUD & isolation check | **PENDING MANUAL** | Run after live demo seeding and second test account login |

---

## 3. Exact Startup & Verification Commands

```powershell
cd C:\Users\Prash\Desktop\Campusmate

# Start local app pointing at live campusmate-sprint-2 (no PostgreSQL/Docker)
npm run dev

# Static, lint, and build checks
npm run typecheck
npm run lint
npm run build

# Emulator security rules (12/12 groups)
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
$env:XDG_CONFIG_HOME = "$env:TEMP\cm-xdg"
npx firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"

# Playwright Auth + RTDB emulator regression suite (21/21 assertions)
npx firebase emulators:exec --project campusmate-sprint-2 --only auth,database "node tests/e2e-emulator.mjs"
```

---

## 4. Remaining Limitations & Manual Steps Required

1. **Interactive Admin Login & Seeding:** Sign in at [http://localhost:3000/login](http://localhost:3000/login) with your Admin account (`<ADMIN_UID>`), open `/admin`, and click **Seed Synthetic Demo Data** (click a second time to verify zero duplicates on live RTDB).
2. **Interactive Auth Testing:** Verify live **Continue with Google** (personal Gmail must stay `GUEST`/`PENDING_ENROLLMENT`), live student registration + real email verification link, and **Forgot password?**.
3. **Live Two-Account CRUD Check:** Verify private reminder isolation and cross-user Lost & Found / Hostel Assistance workflows on live `campusmate-sprint-2`, then clean up only synthetic test records.
4. **Java 21 Notice:** `firebase-tools` (`15.40.0`) warns that `firebase-tools@16` plans to require Java `>= 25`; OpenJDK `21.0.13.1 LTS` currently runs all emulators cleanly.
5. **Spark Free Tier File Strategy:** Academic resources use bundled `/sample-resources/*.pdf` and verified external `https://` links (no paid Firebase Storage, no Base64 blobs in RTDB).
