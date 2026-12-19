# GitHub issues and Project board

The authorized repository is [prashant56sp20301493-hub/Campusmate](https://github.com/prashant56sp20301493-hub/Campusmate). The submission deadline is December 19, 2026 at 7:00 PM IST. These 21 issue bodies follow the current execution brief. They supersede the earlier two-student planning board and retain relevant verification tasks from the [Phase 0 audit](CODEX-PROJECT-AUDIT.md). Local demonstration is the submission target.

## Hosted evidence

The owner created 21 verified issues and assigned seven to each team member. All 21 were open at creation. CM identifiers are stable keys for duplicate detection. These are central assignments made by the owner.

| Draft | Planned assignee | Branch | Milestone | GitHub issue number and link |
| --- | --- | --- | --- | --- |
| CM-01 | @prashant56sp20301493-hub | prashant | M2 | [#1](https://github.com/prashant56sp20301493-hub/Campusmate/issues/1) |
| CM-02 | @prashant56sp20301493-hub | prashant | M2 | [#2](https://github.com/prashant56sp20301493-hub/Campusmate/issues/2) |
| CM-03 | @prashant56sp20301493-hub | prashant | M2 | [#3](https://github.com/prashant56sp20301493-hub/Campusmate/issues/3) |
| CM-04 | @prashant56sp20301493-hub | prashant | M2 | [#4](https://github.com/prashant56sp20301493-hub/Campusmate/issues/4) |
| CM-05 | @prashant56sp20301493-hub | prashant | M2 | [#5](https://github.com/prashant56sp20301493-hub/Campusmate/issues/5) |
| CM-06 | @prashant56sp20301493-hub | prashant | M1 | [#6](https://github.com/prashant56sp20301493-hub/Campusmate/issues/6) |
| CM-07 | @prashant56sp20301493-hub | prashant | M3 | [#7](https://github.com/prashant56sp20301493-hub/Campusmate/issues/7) |
| CM-08 | @NagarajPai21 | nagaraj | M2 | [#8](https://github.com/prashant56sp20301493-hub/Campusmate/issues/8) |
| CM-09 | @NagarajPai21 | nagaraj | M2 | [#9](https://github.com/prashant56sp20301493-hub/Campusmate/issues/9) |
| CM-10 | @NagarajPai21 | nagaraj | M2 | [#10](https://github.com/prashant56sp20301493-hub/Campusmate/issues/10) |
| CM-11 | @NagarajPai21 | nagaraj | M2 | [#11](https://github.com/prashant56sp20301493-hub/Campusmate/issues/11) |
| CM-12 | @NagarajPai21 | nagaraj | M2 | [#12](https://github.com/prashant56sp20301493-hub/Campusmate/issues/12) |
| CM-13 | @NagarajPai21 | nagaraj | M2 | [#13](https://github.com/prashant56sp20301493-hub/Campusmate/issues/13) |
| CM-14 | @NagarajPai21 | nagaraj | M3 | [#14](https://github.com/prashant56sp20301493-hub/Campusmate/issues/14) |
| CM-15 | @Kavan111 | kavan | M2 | [#15](https://github.com/prashant56sp20301493-hub/Campusmate/issues/15) |
| CM-16 | @Kavan111 | kavan | M2 | [#16](https://github.com/prashant56sp20301493-hub/Campusmate/issues/16) |
| CM-17 | @Kavan111 | kavan | M2 | [#17](https://github.com/prashant56sp20301493-hub/Campusmate/issues/17) |
| CM-18 | @Kavan111 | kavan | M2 | [#18](https://github.com/prashant56sp20301493-hub/Campusmate/issues/18) |
| CM-19 | @Kavan111 | kavan | M2 | [#19](https://github.com/prashant56sp20301493-hub/Campusmate/issues/19) |
| CM-20 | @Kavan111 | kavan | M2 | [#20](https://github.com/prashant56sp20301493-hub/Campusmate/issues/20) |
| CM-21 | @Kavan111 | kavan | M3 | [#21](https://github.com/prashant56sp20301493-hub/Campusmate/issues/21) |

## Board, labels and milestones

The private [Campusmate — Tech Sprint 2.0](https://github.com/users/prashant56sp20301493-hub/projects/1) status board contains all 21 mapped issues. Its available statuses are **Backlog**, **To Do**, **In Progress**, **In Review** and **Done**. Teammate repository access and Project permissions are separate. Use **In Review** when a genuine PR or verification deliverable awaits review, and **Done** when the acceptance criteria and required review are satisfied.

All 16 requested labels are verified in the [repository](https://github.com/prashant56sp20301493-hub/Campusmate/labels).

- firebase, authentication, database, security
- navigation, frontend, accessibility
- ai, langchain, rest-api
- testing, documentation, integration
- high-priority, bug, enhancement

| Key | Milestone | Scope |
| --- | --- | --- |
| M1 | [Repository and Planning](https://github.com/prashant56sp20301493-hub/Campusmate/milestone/1) | Baseline workflow and repository checks |
| M2 | [Feature Validation and Improvements](https://github.com/prashant56sp20301493-hub/Campusmate/milestone/2) | Audited functionality and prioritized fixes |
| M3 | [Final Integration and Submission](https://github.com/prashant56sp20301493-hub/Campusmate/milestone/3) | Final verification, demo and reporting |

Set up supported views for status board, assignee table, priority and milestone. Record project scope or authentication blockers and continue issue and local work where verified permissions permit.

Verify the active account before account-specific operations. If central assignment is permitted, the owner assigns seven mapped issues to each member and records those as owner assignments. If individual self-assignment is required, use the member's authenticated account with the actual assigned number: `gh issue edit ISSUE_NUMBER --repo prashant56sp20301493-hub/Campusmate --add-assignee @me`. Confirm assignment counts from the hosted issue list.

## Copy-ready issue bodies

### Prashant · 17 estimated hours

#### CM-01 · Validate Firebase email/password authentication and registration

- **Sprint reference** CM-01
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 2 hours
- **Milestone and labels** M2 · firebase, authentication, testing

Firebase registration and protected routing exist. A scratch emulator rerun reached synthetic enrollment and credential rejection. Reproduce this on an unmodified checkout.

**Relevant paths** `src/app/register/page.jsx`, `src/app/login/page.jsx`, `src/context/AuthContext.jsx`, `tests/e2e-emulator.mjs`.

- [ ] Replay registration, invalid credentials, sign-in, logout, and reload using synthetic users. Replace stale browser selectors when necessary.
- [ ] Verify acceptance. Valid registration reaches the expected enrollment state, incorrect credentials produce safe feedback, and logout clears protected access.
- [ ] Record test evidence from Auth Emulator and browser regression.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-02 · Verify Google Sign-In, email verification and password recovery

- **Sprint reference** CM-02
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 2 hours
- **Milestone and labels** M2 · firebase, authentication, testing

All three paths exist in source. Google popup and delivered inbox links need fresh manual evidence.

**Relevant paths** `src/context/AuthContext.jsx`, `src/app/login/page.jsx`, `src/app/profile/ProfileClient.jsx`, `docs/FIREBASE-ACTIVATION-GUIDE.md`.

**Dependencies** 01, authorized test accounts.

- [ ] Check the authorized dev domain and rehearse verification/reset with synthetic accounts. Use a separately authorized environment for live Google and inbox checks.
- [ ] Verify acceptance. Record verified and blocked steps separately. Google enrollment, delivered link action and password reset are independently evidenced before claiming completion.
- [ ] Record test evidence from Auth Emulator and approved manual provider checks.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-03 · Strengthen role-based access control and protected routes

- **Sprint reference** CM-03
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 3 hours
- **Milestone and labels** M2 · authentication, security, high-priority

Server, UI and rules consult role or enrollment status at different boundaries. Unauthenticated redirects passed local smoke checks.

**Relevant paths** `src/lib/firebase-server.js`, `src/lib/require-page-user.js`, `src/context/AuthContext.jsx`, `src/components/ProtectedRoute.jsx`, `database.rules.json`.

**Dependencies** 04 shared rules.

- [ ] Document the role/state matrix and reconcile inconsistencies across page, session and RTDB policy.
- [ ] Verify acceptance. Guest, student, faculty, admin and suspended users receive the intended access after refresh and role changes.
- [ ] Record test evidence from Emulator role matrix and protected-page smoke.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-04 · Verify Firebase RTDB CRUD, security rules and cross-user isolation

- **Sprint reference** CM-04
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 3 hours
- **Milestone and labels** M2 · firebase, database, security, testing

The rules child passed 12 groups. Recheck user-owned writes and visibility of unapproved resources at the database boundary.

**Relevant paths** `database.rules.json`, `src/lib/rtdb-service.js`, `tests/security-rules.test.mjs`.

**Dependencies** 03 shared access policy, 12 moderation visibility.

- [ ] Run positive owner CRUD and independent unauthorized-user assertions; agree on staff and owner visibility for moderated resources.
- [ ] Verify acceptance. Two synthetic accounts preserve user-specific records and role-scoped moderation visibility. No production writes.
- [ ] Record test evidence from Local RTDB Emulator rules and browser owner checks.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-05 · Validate administrator and faculty account management

- **Sprint reference** CM-05
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · firebase, authentication, testing

Admin linking UI rendered during the scratch Phase 10C suite. Full role lifecycle and operator setup remain to verify.

**Relevant paths** `src/app/admin/AdminClient.jsx`, `src/app/faculty-portal/FacultyPortalClient.jsx`, `src/lib/rtdb-service.js`, `scripts/set-firebase-role.mjs`.

**Dependencies** 03, 11.

- [ ] Verify operator prerequisites and exercise provision, link, unlink and revoke in an isolated target.
- [ ] Verify acceptance. Account membership and directory linkage remain consistent after changes; stale sessions no longer expose removed rights.
- [ ] Record test evidence from Emulator role lifecycle and scoped admin UI check.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-06 · Configure GitHub Actions, repository security and automated testing

- **Sprint reference** CM-06
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 2.5 hours
- **Milestone and labels** M1 · security, testing, integration, high-priority

A clean local build passed with synthetic Firebase values. GitHub Actions execution and repository protections need genuine hosted evidence.

**Relevant paths** `.github/workflows/ci.yml`, `package.json`, `package-lock.json`, `firebase.json`, `tests/`.

**Dependencies** 21 for browser portability.

- [ ] Configure least-privilege checks on all four branches and PRs into main. Use the lockfile, compatible Node/Java and emulator-only fixtures; verify repository protections within owner permissions.
- [ ] Verify acceptance. Workflow publishes lint, dataset, navigation, assistant, rules and production build results without live credentials or deployment.
- [ ] Record test evidence from Local equivalents and a real GitHub Actions run.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-07 · Complete final integration, assignment verification and submission evidence

- **Sprint reference** CM-07
- **Assignee and branch** @prashant56sp20301493-hub · `prashant`
- **Priority and effort** P0 · 2.5 hours
- **Milestone and labels** M3 · integration, documentation, high-priority

Phase 0 has baseline evidence. Final hashes, contribution records and reviewer approval require actual team work.

**Relevant paths** `README.md`, `CONTRIBUTING.md`, `docs/TEAM-CONTRIBUTIONS.md`, `docs/FINAL-SUBMISSION-REPORT.md`, `docs/SPRINT-EXECUTION-STATUS.md`.

**Dependencies** 06, genuine reviewed contributions.

- [ ] Integrate reviewed collaborator changes, rerun checks on main and assemble a redacted rubric and local demo report.
- [ ] Verify acceptance. Report distinguishes confirmed and blocked checks and uses actual PR, CI, review and merge URLs where available.
- [ ] Record test evidence from Clean main build, scripted suites and local demo rehearsal.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.


### Nagaraj · 15.5 estimated hours

#### CM-08 · Validate six-floor campus maps and room data

- **Sprint reference** CM-08
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P0 · 3 hours
- **Milestone and labels** M2 · navigation, frontend, high-priority

Six floors and 98 room records passed dataset checks. Clean builds exclude restricted map imagery, and six physical conflicts remain open.

**Relevant paths** `src/app/navigation/NavigationClient.jsx`, `src/lib/campus-nav-data.js`, `src/lib/real-campus-data.js`, `docs/ONSITE-VERIFICATION-CHECKLIST.md`.

**Dependencies** Institutional publication approval.

- [ ] Verify identifiers, floor metadata, absent-image states and permission for institutional assets. Keep on-site verification separate.
- [ ] Verify acceptance. Each floor renders an approved image or legible fallback; canonical room counts and unresolved records are documented.
- [ ] Record test evidence from Dataset suite and clean-checkout browser smoke.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-09 · Improve corridor-based indoor navigation and multi-floor routing

- **Sprint reference** CM-09
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P0 · 2.5 hours
- **Milestone and labels** M2 · navigation, testing, high-priority

Graph tests validated 152 indoor nodes, 360 directed edges and 32 stair transitions. UI fallback and guidance need clean-browser verification.

**Relevant paths** `src/app/navigation/NavigationClient.jsx`, `src/lib/navigation-graph.js`, `tests/navigation-corridor-validation.test.mjs`.

**Dependencies** 08.

- [ ] Check route instructions, transitions, unreachable targets and absent-map behavior. Fix verified regressions.
- [ ] Verify acceptance. Users can follow supported indoor routes and see a helpful message for unavailable targets. Software coverage stays separate from site measurements.
- [ ] Record test evidence from Navigation graph suite and same-floor/multi-floor browser walk-through.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-10 · Verify laboratory and classroom finder search

- **Sprint reference** CM-10
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · navigation, frontend, testing

Forty labs and nine classrooms exist in the current inventory. The graph suite does not exercise all browser filtering combinations.

**Relevant paths** `src/app/navigation/NavigationClient.jsx`, `src/lib/real-campus-data.js`, `tests/e2e-real-campus.mjs`.

**Dependencies** 08, 09.

- [ ] Check exact/partial identifiers, leading zeros, filter combinations, empty results and room deep links.
- [ ] Verify acceptance. Search results and selected floors match the dataset and clear filters restore the expected results.
- [ ] Record test evidence from Dataset checks plus browser result/filter fixtures.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-11 · Validate faculty directory and real-time availability

- **Sprint reference** CM-11
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · frontend, database, testing

The 123 teaching, four leadership and 29 support counts were verified in a scratch browser run. Linked availability needs explicit synchronization evidence.

**Relevant paths** `src/app/faculty/FacultyClient.jsx`, `src/app/faculty-portal/FacultyPortalClient.jsx`, `src/lib/rtdb-service.js`.

**Dependencies** 04, 05.

- [ ] Reproduce directory filters and update availability as a synthetic linked faculty member while a separate student observes.
- [ ] Verify acceptance. Directory groups reconcile, approved updates propagate and unauthorized accounts cannot change faculty status.
- [ ] Record test evidence from Emulator role checks and two-browser-session replay.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-12 · Improve academic resources, bookmarks and PDF previews

- **Sprint reference** CM-12
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · frontend, accessibility, testing

Bundled sample PDFs and resource bookmarks exist. Mobile previews and behavior for links that cannot be embedded need coverage.

**Relevant paths** `src/app/resources/ResourcesClient.jsx`, `src/lib/rtdb-service.js`, `public/sample-resources/`.

**Dependencies** 04.

- [ ] Replay bookmark create/remove and reload. Check preview fallback, keyboard reachability and moderation visibility with the rules owner.
- [ ] Verify acceptance. Bundled PDFs, bookmarks and permitted external links behave consistently across mobile and desktop.
- [ ] Record test evidence from Browser fixture, linked rule assertions and keyboard check.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-13 · Improve responsive design and accessibility

- **Sprint reference** CM-13
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P1 · 2.5 hours
- **Milestone and labels** M2 · frontend, accessibility, bug

An isolated Chrome smoke measured 66px of horizontal overflow on the impact page at 320px. Protected-shell keyboard flows are still pending.

**Relevant paths** `src/app/impact/page.jsx`, `src/components/AppShell.jsx`, `src/components/CorrectionModal.jsx`, `src/app/globals.css`.

**Dependencies** 21 for shared browser coverage.

- [ ] Reproduce and fix narrow-view overflow. Evaluate focus order, dialog focus return, contrast and text alternatives.
- [ ] Verify acceptance. Impact page fits supported widths and users can complete core shell actions by keyboard.
- [ ] Record test evidence from Browser 320/768/1440px checks and manual accessibility pass.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-14 · Verify design system, wireframes and frontend consistency

- **Sprint reference** CM-14
- **Assignee and branch** @NagarajPai21 · `nagaraj`
- **Priority and effort** P2 · 1.5 hours
- **Milestone and labels** M3 · frontend, documentation

Fourteen retrospective wireframes and design-system notes are present. Reconcile them with current CSS and module layout.

**Relevant paths** `DESIGN-SYSTEM.md`, `WIREFRAME/`, `src/app/globals.css`, `src/components/AppShell.jsx`.

**Dependencies** 13.

- [ ] Inventory the wireframes, compare the implemented screens and document remaining layout or token differences.
- [ ] Verify acceptance. Submission material clearly identifies retrospective work and reflects the actual interface without exposing institutional assets.
- [ ] Record test evidence from Manual viewport and component consistency review.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.


### Kavan · 16.5 estimated hours

#### CM-15 · Verify Gemini chatbot integration and error handling

- **Sprint reference** CM-15
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P0 · 2.5 hours
- **Milestone and labels** M2 · ai, testing, high-priority

The actual LangChain call exists and offline helper checks passed. Current live model and quota response need approved evidence.

**Relevant paths** `src/app/api/assistant/route.js`, `src/lib/gemini-assistant.js`, `tests/assistant-security.test.mjs`.

**Dependencies** 03, approved provider access.

- [ ] Exercise deterministic success, provider error, timeout and rate-limit responses offline. Use an approved provider only for synthetic live smoke.
- [ ] Verify acceptance. Responses and errors are clear, server-only credentials stay outside evidence, and live results are labeled separately.
- [ ] Record test evidence from Offline assistant suite, mocked handler and approved live smoke.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-16 · Improve LangChain context, grounding and privacy

- **Sprint reference** CM-16
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P1 · 2.5 hours
- **Milestone and labels** M2 · ai, langchain, security

Campus context, allowlisted source links and redaction are implemented. Coverage should verify refusal and unsupported results with synthetic prompts.

**Relevant paths** `src/lib/assistant-context.js`, `src/lib/gemini-assistant.js`, `src/lib/assistant-rate-limit.js`, `tests/assistant-security.test.mjs`.

**Dependencies** 15 basic provider behavior.

- [ ] Review data minimization, scope and response grounding, with tests for unknown locations and private data handling.
- [ ] Verify acceptance. Campus answers stay tied to approved context, unsupported facts are qualified, and synthetic privacy cases pass.
- [ ] Record test evidence from Assistant helper tests and mocked conversation fixtures.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-17 · Verify Open-Meteo REST API, caching and error states

- **Sprint reference** CM-17
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P0 · 2.5 hours
- **Milestone and labels** M2 · rest-api, testing, high-priority

The actual route passed six mocked weather cases. DNS blocked the current live forecast check.

**Relevant paths** `src/app/api/weather/route.js`, `src/lib/weather.js`, `src/components/CampusWeatherCard.jsx`.

**Dependencies** 21 for browser infrastructure.

- [ ] Make normalization, cache, refresh and stale/error checks repeatable; verify data attribution and one permitted live result when available.
- [ ] Verify acceptance. Current and stale displays are actionable, refresh limits work and evidence identifies mocked versus live data.
- [ ] Record test evidence from Mocked handler/browser cases plus permitted live response.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-18 · Validate announcements and reminders

- **Sprint reference** CM-18
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · database, frontend, testing

Rules cover access and owned reminder CRUD, with pending browser evidence for calendar and read status.

**Relevant paths** `src/app/announcements/AnnouncementsClient.jsx`, `src/app/reminders/RemindersClient.jsx`, `tests/e2e-emulator.mjs`.

**Dependencies** 04, 21.

- [ ] Replay staff announcement publishing and student read status, reminder create/edit/complete/delete and calendar navigation.
- [ ] Verify acceptance. Correct permissions, persistent read markers and consistent reminder calendar/list views.
- [ ] Record test evidence from Emulator browser replay and access-rules regression.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-19 · Improve Lost & Found and Hostel–Day Scholar assistance

- **Sprint reference** CM-19
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · database, frontend, testing

The modules and participant checks exist. Current browser replay is needed for state changes and contention.

**Relevant paths** `src/app/lost-found/LostFoundClient.jsx`, `src/app/hostel-assistance/HostelAssistanceClient.jsx`, `src/lib/rtdb-service.js`.

**Dependencies** 04, 21.

- [ ] Exercise synthetic creation, claiming, recovery, assistance acceptance and private messages.
- [ ] Verify acceptance. Participant-specific states remain consistent with competing accounts, with clear feedback for unavailable actions.
- [ ] Record test evidence from Emulator two-account workflow and browser smoke.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-20 · Validate notifications, preferences and user settings

- **Sprint reference** CM-20
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P1 · 2 hours
- **Milestone and labels** M2 · frontend, database, testing

Notifications and account preferences exist in separate surfaces. One scratch retry verified filtering and mark-read after correcting recipient fixture ownership.

**Relevant paths** `src/app/notifications/NotificationsClient.jsx`, `src/app/profile/ProfileClient.jsx`, `src/components/AppShell.jsx`, `tests/e2e-phase10c.mjs`.

**Dependencies** 04, 21.

- [ ] Correct recipient-owned fixtures, test unread badge/filter and reload, and inventory which account preferences exist.
- [ ] Verify acceptance. Read state persists for the right user across surfaces. The report identifies settings implemented and absent.
- [ ] Record test evidence from Emulator two-session replay and profile smoke.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.

#### CM-21 · Add portable regression tests and final demonstration verification

- **Sprint reference** CM-21
- **Assignee and branch** @Kavan111 · `kavan`
- **Priority and effort** P0 · 3 hours
- **Milestone and labels** M3 · testing, documentation, integration

Default Playwright Chromium was unavailable locally. Scratch runs required browser, fixture or selector adjustments, and some scripts assume private media and output paths.

**Relevant paths** `tests/e2e-emulator.mjs`, `tests/e2e-phase10c.mjs`, `tests/e2e-real-campus.mjs`, `docs/FINAL-PRESENTATION-AND-DEMO.md`.

**Dependencies** 06 for CI configuration, 08 for maps.

- [ ] Use clean-checkout fixtures, configurable browser/output paths and localhost-only emulator checks. Rehearse the local demo with labeled evidence.
- [ ] Verify acceptance. Regression starts from a clean checkout, and the demo reports what was actually exercised without private assets or live secrets.
- [ ] Record test evidence from Browser smoke, emulator E2E and local demo walk-through.
- [ ] Attach the redacted result to this issue or its genuine PR. A reviewer confirms the acceptance evidence before moving to Done.
