# Phase 0 test report

Environment is Windows PowerShell, Node v24.20.0, npm 12.2.3, JDK 21.0.13. All checks used installed packages. Build and emulator work ran in scratch outside the application checkout. The build used source from the current worktree, local package versions, six tracked sample PDFs, synthetic Firebase configuration and no institutional media or production secret.

| Command or check | Result | Scope |
| --- | --- | --- |
| npm run lint | Pass, exit 0 | Active ESLint config excludes generated, private, Prisma and legacy paths. |
| npm run test:nav | 8/8 | 152 nodes, 360 directed edges, 9,772 sampled graph checks, constrained routes, all six floors, unknown destination fallback and outdoor edge references. |
| Direct all-record graph reachability census | 152/152 indoor nodes, 83/83 linked rooms and 18/18 outdoor nodes | Counted from the indoor main entry and outdoor gate using the production path algorithms. Fifteen room records have no route-node link. Physical accuracy remains pending. |
| npm run test:campus | 7/7 | Counts, identifier uniqueness, route and data relationships, current local ignored image availability and faculty field/provenance constraints. The local asset assertion needs a clean-checkout mode in CI. |
| npm run test:assistant | 7/7 | Redaction, allowlists, safe campus context, prompt constraints, structured parse fallback, safe error classes and per-UID process-local limit. No model request. |
| node tests/demo-isolation-and-roles.test.mjs | 6/6 | Fixture identity collisions, undiluted real faculty data, labelled samples, bundled PDFs and simulated demo-only deletion. |
| Firebase emulators:exec --project demo-campusmate --only database with node tests/security-rules.test.mjs | Child succeeded 12/12, exit 0; wrapper exit 1 | Rules loaded from scratch configuration, loopback RTDB fixture. CLI reported unexpected error during shutdown after successful assertions. Java 21 deprecation warning for future Firebase CLI 16. |
| npm run build | Pass, exit 0 on retry | First attempt failed because the Windows sandbox Temp path contained an exclamation mark rejected by Webpack. Retried in a permitted scratch path with ordinary characters. 24 app endpoints, plus framework not-found and metadata icon, appeared in the build table. |
| next start on 127.0.0.1 with synthetic config, local HTTP smoke | 23/23 expected statuses | Five public/health 200, 14 protected page 307 redirects, two unauthenticated API 401, two missing campus image 404. The expected 404s confirm a checkout/asset gap. |
| Headless Playwright smoke with installed Chrome via channel | 12 renders, one viewport defect | 320, 768 and 1440px at landing, login, register and impact. /impact at 320px had 66px document overflow. Other observations had zero overflow. All outside requests from browser blocked in this smoke. |
| Default Playwright browser launch probe | Blocked | Expected bundled Chromium executable absent. Installed system Chrome worked for isolated phase-specific smoke. |
| Auth+RTDB browser suite, scratch adaptation | Failed on a stale locator in initial run | Used installed Chrome and a demo-only namespace. Protected redirects and unauthorized assistant checks passed. Test expected a button named exactly “Sign In” while the app labels it “Sign In as [category]”. |
| Auth+RTDB browser suite, scratch locator retry | Partial checks, suite failed | After adapting the sign-in locator in scratch, rejected credentials and synthetic registration/pending enrollment passed. It reached the admin page and then timed out on the old “Seed Synthetic Demo Data” label. The app uses “Seed Sample Data”. Remaining workflow checks did not execute. |
| Phase 10C browser suite, scratch adaptation | Five reported groups passed; CLI teardown initially returned exit 1 | Used demo-only Auth and RTDB, installed Chrome, with screenshot output disabled. Initial mark-read failed because seeded notification records carried the administrator UID. Binding fixture records to their recipient in scratch allowed verification of faculty redirect, notification filtering and individual mark-read, profile bio and reauthentication UI, directory counts, and admin preview and linking UI. |
| Firebase rules with isolated CLI config store | 12/12, exit 0 | Redirected XDG_CONFIG_HOME to a runner temp directory. This resolved the earlier Windows CLI configstore permission failure at teardown. |
| Direct weather handler with mocked upstream | 6/6 | Node import hook resolved app aliases. An injected fetch exercised the actual handler for fresh normalization, cached response, cooldown, forced refresh, stale fallback and malformed payload. No network. |
| Direct Open-Meteo read-only check | Blocked | api.open-meteo.com could not resolve in the shell and the direct API URL could not be fetched through web access. Provider contract and terms were checked independently. Historical live result remains historical. [Open-Meteo API](https://open-meteo.com/en/docs) |
| Git diff --check | Pass | No whitespace errors reported in existing tracked diff. Separate docs QA covered new paths and links. |

## Test files and coverage

| File | Normal scope |
| --- | --- |
| security-rules.test.mjs | Twelve local RTDB rule groups, including anonymous/guest boundaries, admin membership, owner reminders, staff announcements, resources, linked faculty, private claims/messages, assistance and audit integrity. |
| navigation-corridor-validation.test.mjs | Floor bounds, sampled corridor routes, entry reachability, cross-floor stair edges, bad destinations and outdoor edge validation. |
| real-campus-validation.test.mjs | Dataset integrity, room/lab/bounds/graph, faculty consistency, local file existence and census. |
| assistant-security.test.mjs | Offline AI utilities and limiter. |
| demo-isolation-and-roles.test.mjs | Fixture partitioning and synthetic assets. |
| e2e-emulator.mjs | Playwright integrated registration, Auth/RTDB CRUD, role/login, student utilities, mobile layouts and mocked assistant behavior. |
| e2e-real-campus.mjs | Real campus data combined with local Auth/RTDB emulator, room/lab/faculty flows and screenshot output. |
| e2e-phase10b.mjs | Public/unauthenticated browser and viewport smoke against a supplied server. May write screenshots to historical default directory unless overridden. |
| e2e-full-phase10b.mjs | Auth+RTDB emulator flows for roles, public-linked modules, maps/resources/faculty and broad dashboard screenshots. Hardcoded screenshot path. |
| e2e-phase10c.mjs | Local fixture Auth+RTDB test for faculty portal, notifications, profile updates, faculty counts and admin linking/demo tooling. Hardcoded screenshot path. |

Phase-specific original browser scripts were not counted as passes. The installed default Playwright browser was absent. Some scripts also assume workstation-specific output paths or ignored map images. Keep true browser baseline explicit and run original scripts after fixture path and browser portability are approved. Historical Phase 7–10C verification is documented by prior reports and does not substitute for fresh execution.

## Remaining verification

- Live Google popup, inbox password reset/verification and two authorized test accounts for live RTDB isolation. Check active rules, role change and session invalidation in a controlled environment first.
- Run current app endpoint against real Open-Meteo under a permitted network, then add deterministic handler tests for refresh, cache, error and stale/empty.
- Approved single/limited Gemini smoke with synthetic prompts. Existing results cover deterministic context/helpers rather than actual provider behavior.
- Clean-asset campus navigation and /impact overflow confirmation after fixes. Keyboard/accessibility, linked faculty, notification synchronization, admin import/rollback and real world graph verification remain pending.
- Node minimum and Java tooling should be pinned in CI. Add portable Playwright install/launch and remove workstation-specific write locations in a separately approved implementation phase.
