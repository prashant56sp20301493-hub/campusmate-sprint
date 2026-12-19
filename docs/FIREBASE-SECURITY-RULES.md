# Firebase Realtime Database Security Rules & Emulator Guide

Security rules are defined in [database.rules.json](file:///c:/Users/Prash/Desktop/Campusmate/database.rules.json) and configured in [firebase.json](file:///c:/Users/Prash/Desktop/Campusmate/firebase.json).

---

## Key Security Guarantees
1. **Default Deny Root:** `".read": false, ".write": false` at `/` — unauthenticated requests are rejected across the entire database (`seedSyntheticDemoDataToRtdb` writes per authorized path instead of root `/`).
2. **Strict `$uid` Private Isolation:**
   - `/reminders/$uid`, `/userResources/$uid`, `/announcementReads/$uid`, `/notifications/$uid` allow reads/writes only when `auth != null && auth.uid === $uid`.
   - `/users` root listing is restricted strictly to `ADMIN`; individual `/users/$uid` is readable/writable by owner `$uid` or `ADMIN`.
3. **Privilege Escalation Prevention & `skipVerificationEmail` Isolation (`/memberships/$uid`):**
   - Verified students can self-create `VERIFIED_STUDENT` only when `isDemo === false`, `auth.token.email_verified === true`, `auth.token.email === newData.email`, `@sahyadri.edu.in`, and valid USN `^4SF[0-9]{2}[A-Z]{2,4}[0-9]{3}$`.
   - Controlled demo accounts (`skipVerificationEmail`) and arbitrary Google accounts are restricted on self-write to `GUEST` + `PENDING_ENROLLMENT` (blocked from all institutional nodes until an `ADMIN` promotes them to `DEMO_APPROVED` or `STUDENT`/`FACULTY`).
   - Users **cannot** change their `role` or `isDemo` flag or approve themselves; only `ADMIN` (custom claim or verified `ADMIN` membership) can grant `FACULTY`, `ADMIN`, or `DEMO_APPROVED`.
4. **Atomic & Role-Scoped Writes:**
   - `/announcements` & `/campus`: writable only by `FACULTY`/`ADMIN` (announcements) or `ADMIN` (campus catalog).
   - `/facultyAvailability/$facultyId`: writable only by `ADMIN` or the `FACULTY` user whose `linkedUid === auth.uid`.
   - `/resources/$resourceId`: students can only submit `PENDING` resources (no `data:` Base64 URLs) and cannot self-approve; verified members can atomically increment `downloads`.
   - `/assistance/$requestId`: requesters cannot self-accept (`helperUid === requesterUid`) or overwrite an assigned helper; helper acceptance `OPEN -> ACCEPTED` requires `helperUid === auth.uid` and `requesterUid !== auth.uid`; supports `ACCEPTED -> IN_PROGRESS -> READY_FOR_COLLECTION -> COMPLETED` (requester confirmation).
   - `/messages/$conversationId`: uses non-colliding `chat_ast_` and `chat_lf_` prefixes, readable/writable only by verified participants (`requesterUid`/`helperUid` for `chat_ast_*`, `reporterUid`/verified claimant in `lostFoundClaimants` for `chat_lf_*`, or `ADMIN`).
   - `/auditLogs/$logId`: append-only (`!data.exists()`), readable only by `ADMIN`.

---

## Verified Emulator Prerequisites & Execution (Windows)
Local Firebase RTDB & Auth emulation uses **Eclipse Temurin OpenJDK 21** (`21.0.13.102`, preserving existing Java 8 JRE) and project-local **`firebase-tools` (`15.40.0`)** + **`@firebase/rules-unit-testing`**:
```powershell
cd C:\Users\Prash\Desktop\Campusmate
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
$env:XDG_CONFIG_HOME = "$env:TEMP\cm-xdg"
New-Item -ItemType Directory -Path $env:XDG_CONFIG_HOME -Force | Out-Null

# 1. Run 11-group RTDB security rules test suite
npx firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"

# 2. Run full Playwright + Auth/RTDB Emulator E2E suite
npx firebase emulators:exec --project campusmate-sprint-2 --only auth,database "node tests/e2e-emulator.mjs"
```
All 11 security rule test groups in [security-rules.test.mjs](file:///c:/Users/Prash/Desktop/Campusmate/tests/security-rules.test.mjs) passed with exit code `0`.

---

## Publishing Rules to Live Firebase (Only After Emulator Verification & Approval)
1. Authenticate Firebase CLI (`firebase login`) and select project `campusmate-sprint-2`.
2. Deploy **only** the Realtime Database security rules:
   ```powershell
   firebase deploy --only database --project campusmate-sprint-2
   ```
   *(Alternatively, paste the contents of `database.rules.json` into **Firebase Console → Realtime Database → Rules** and click **Publish**.)*

---

## Trusted Server-Side Admin / Faculty Role Provisioning
Never embed private service-account keys in frontend code or commit JSON keyfiles. To assign the first `ADMIN` or `FACULTY` custom claim securely:
1. Download a Firebase service account JSON from **Project Settings → Service Accounts** outside the repo (or set server-only `FIREBASE_ADMIN_*` variables in `.env.local`).
2. Install `firebase-admin` temporarily in a non-committed admin context or `--no-save` (`npm install --no-save firebase-admin`).
3. Run:
   ```powershell
   node scripts/set-firebase-role.mjs <FIREBASE_UID> ADMIN STAFF
   ```
4. The target user should sign out and sign back in to refresh their ID token claims.
