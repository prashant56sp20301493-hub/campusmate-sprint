# Issue #2 — Role-Based Access Control & Administrator Authorization

## Issue Title
Strengthen Role-Based Access Control and Administrator Management (#2)

## Actual Implementation Changes
- Fixed `buildMergedProfile()` in `src/context/AuthContext.jsx` so `ADMIN`/`FACULTY` sessions no longer hardcode `membershipStatus = "STAFF"` over a `SUSPENDED` or updated RTDB membership record. It now resolves through `resolveAuthoritativeMembership()`.
- Reordered `src/components/ProtectedRoute.jsx` so `SUSPENDED` accounts are always blocked immediately with a dedicated suspended notice before `allowedRoles` checks execute.
- Added `validateAdminMembershipUpdate()` in `src/lib/rbac-policy.js` and enforced it in `adminUpdateMembership()` in `src/lib/rtdb-service.js` to block non-admins, suspended admins, empty target UIDs, invalid role/status values, self-demotion, and self-suspension.
- Hardened `adminLinkFacultyUid()` in `src/lib/rtdb-service.js` to reject suspended admins and empty faculty record IDs.
- Expanded `tests/rbac-server.test.mjs` with administrator membership mutation policy tests.

*(Prior baseline commit `03ee0ba` already added `src/lib/rbac-policy.js` and wired `hasActiveRole()` / `isAuthorizedForAssistant()` into `src/lib/firebase-server.js`, `src/lib/auth.js`, `src/app/api/assistant/route.js`, `src/app/admin/page.jsx`, and `src/app/faculty-portal/page.jsx`.)*

## Modified Files
- `src/lib/rbac-policy.js`
- `src/context/AuthContext.jsx`
- `src/components/ProtectedRoute.jsx`
- `src/lib/rtdb-service.js`
- `tests/rbac-server.test.mjs`
- `docs/evidence/issue-02-role-access/TEST-RESULTS.md`

## Tests Executed
| Test | Result | Notes |
| --- | --- | --- |
| `node tests/rbac-server.test.mjs` | **PASS (8/8)** | Bootstrap, suspended student, suspended/demoted ADMIN/FACULTY, `DEMO_APPROVED`, fail-closed tampering, assistant auth, active role guard, admin mutation validation |
| `npm run lint` | **PASS (exit 0)** | Zero ESLint errors or warnings |

## Failed Tests
- None.

## Pending Manual Tests
- Interactive two-account live Firebase test verifying Admin tab rejection for Student, Faculty portal availability sync, and live account suspension session check.

## Screenshot References
- Role-tab login screenshots are captured under `docs/evidence/issue-05-final-integration/` (no real user emails, tokens, or UIDs).

## Known Limitations
- Server-side ID token verification relies on a 2.5s timeout read of `memberships/{uid}` from RTDB; if RTDB is temporarily unreachable, it falls back safely to the signed Firebase token claims.
