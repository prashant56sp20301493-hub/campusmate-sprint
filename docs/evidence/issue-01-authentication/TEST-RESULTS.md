# Issue #1 — Authentication Validation & Error Handling Verification

## Issue Title
Validate Firebase Authentication, Google Sign-In and Password Recovery (#1)

## Actual Implementation Changes
- Added shared `validateEmailInput()` (trim, lowercase normalization, length and format check) and `validatePasswordInput()` (minimum length + letter/number complexity) helpers in `src/lib/validators.js`.
- Hardened `mapFirebaseAuthError()` in `src/context/AuthContext.jsx` to map `auth/missing-email`, `auth/invalid-login-credentials`, `auth/cancelled-popup-request`, `auth/account-exists-with-different-credential`, and `auth/operation-not-allowed`, and removed the raw `err.message` fallback so internal Firebase messages are not leaked.
- Updated `registerWithEmail()`, `loginWithEmail()`, and `resetPassword()` in `src/context/AuthContext.jsx` to validate and normalize inputs before calling Firebase, enforce password complexity on signup, and suppress `auth/user-not-found` on password reset to avoid account enumeration.
- Added duplicate-submission guards (`if (busy) return;` / `if (loading) return;`) in `src/app/login/page.jsx` and `src/app/register/page.jsx`.
- Replaced the account-confirming password reset notice in `src/app/login/page.jsx` with a neutral, non-enumerating confirmation message.
- Added automated regression suite `tests/auth-validation.test.mjs`.

## Modified Files
- `src/lib/validators.js`
- `src/context/AuthContext.jsx`
- `src/app/login/page.jsx`
- `src/app/register/page.jsx`
- `tests/auth-validation.test.mjs`
- `docs/evidence/issue-01-authentication/TEST-RESULTS.md`

## Tests Executed
| Test | Result | Notes |
| --- | --- | --- |
| `node tests/auth-validation.test.mjs` | **PASS (6/6)** | Email normalization, invalid/oversized email rejection, password complexity, Sahyadri pattern, USN format, enrollment match |
| `npm run lint` | **PASS (exit 0)** | Zero ESLint errors or warnings |

## Failed Tests
- None.

## Pending Manual Tests
- Interactive live Google Sign-In popup account selection and institutional enrollment completion on a real Google account.
- Real password recovery email delivery and link completion in an authorized inbox.
- Live email verification link click-through for a new `@sahyadri.edu.in` mailbox.

## Screenshot References
- Public login and registration UI screenshots are captured under `docs/evidence/issue-05-final-integration/` during the final local browser verification pass (redacted / synthetic-only, no personal emails or tokens).

## Known Limitations
- Password reset email delivery and live Google OAuth popups require interactive browser and mailbox verification and are not executed automatically in headless CI.
- Client-side validation complements, and does not replace, Firebase Authentication server enforcement.
