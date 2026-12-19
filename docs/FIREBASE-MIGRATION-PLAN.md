# Firebase Migration Plan — Campusmate (Tech Sprint 2.0)

**Status:** Phase 6 Complete — Runtime PostgreSQL, Prisma, `bcryptjs`, and local filesystem upload dependencies have been removed. Campusmate runs directly on **Firebase Authentication + Firebase Realtime Database** (`campusmate-sprint-2`, Spark Free Tier).

---

## 1. Completed Architecture Overview
- **Client SDK Initialization:** [src/lib/firebase.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/firebase.ts) exports singleton `firebaseApp`, `firebaseAuth`, `firebaseDb`, and `googleAuthProvider`.
- **React Context & Route Guards:** [src/context/AuthContext.tsx](file:///c:/Users/Prash/Desktop/Campusmate/src/context/AuthContext.tsx) and [src/components/ProtectedRoute.tsx](file:///c:/Users/Prash/Desktop/Campusmate/src/components/ProtectedRoute.tsx) manage Email/Password, Google Sign-In, email verification, password reset, session persistence, and RTDB `/users/{uid}` + `/memberships/{uid}` hydration.
- **Server ID Token Verification:** [src/lib/firebase-server.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/firebase-server.ts) verifies RS256 Firebase ID tokens via `jose` (`createRemoteJWKSet`) and reads authoritative `/memberships/{uid}` via authenticated RTDB REST lookup.
- **RTDB CRUD Service Layer:** [src/lib/rtdb-service.ts](file:///c:/Users/Prash/Desktop/Campusmate/src/lib/rtdb-service.ts) implements `ref`, `push`, `set`, `get`, `update`, `remove`, `onValue`, `runTransaction`, `query`, `orderByChild`, `equalTo`, and `limitToLast`.
- **Security Rules:** [database.rules.json](file:///c:/Users/Prash/Desktop/Campusmate/database.rules.json) enforces default-deny root, `$uid` isolation, privilege escalation blocks, staff-only announcements/campus writes, atomic claim/errand state rules, private messages, and append-only audit logs.

---

## 2. File Storage Strategy (Zero-Cost MVP)
- Replaced local disk `storage/` writes (`fs`) without activating paid Firebase Blaze Storage or storing Base64 blobs in RTDB.
- Academic Resources accept **bundled sample PDFs** (`/sample-resources/*.pdf`) or **verified `https://` links** (e.g. Google Drive / OneDrive / GitHub), validated by `validateSafeExternalOrBundledUrl()` (rejecting `data:` URIs).
- Lost & Found accepts optional verified `https://` image URLs (rejecting `data:` Base64 strings).

---

## 3. Legacy Dependency Removal Summary
- Removed `@prisma/client`, `prisma`, `bcryptjs`, `@types/bcryptjs` from [package.json](file:///c:/Users/Prash/Desktop/Campusmate/package.json).
- Removed `src/lib/prisma.ts`, `src/lib/storage.ts`, `src/lib/demo-seed.ts`, and all retired Prisma `/api/*` routes (`admin`, `announcements`, `assistance`, `dashboard`, `demo`, `faculty`, `lost-found`, `navigation`, `notifications`, `reminders`, `resources`, `search`, `auth/login`, `auth/register`).
- Retained `C:\Users\Prash\Desktop\PKPN` and `C:\Users\Prash\Desktop\Campusmate\campusmate` untouched; no Docker containers or volumes were deleted.
