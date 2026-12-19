# 21 proposed Campusmate GitHub issues

Seven drafts per person. Effort is an engineering estimate excluding external waiting time. Prioritize P0 blockers before deadline work. Issue IDs below are draft references. Coordinate shared paths via the [workflow](CODEX-GITHUB-WORKFLOW.md). No hosted issues have been created.

## Prashant · 16.5 estimated hours

### P01 · Align enrollment, role and suspension policy

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P0, 3 hours.
- Evidence and requirement — Server/UI/rules precedence differs when permissions change.
- Relevant paths — src/lib/firebase-server.js, src/context/AuthContext.jsx, database.rules.json.
- Implementation — Write an authoritative role/status matrix, review policy boundaries and update affected gates.
- Acceptance — Guest, student, faculty, admin and suspended/revoked identities follow documented permissions at every boundary.
- Tests — Run rules and approved emulator role matrix.
- Dependencies — P02 shared rules ownership.
- Suggested commit — fix(auth): align membership and role enforcement.
- Definition of Done — Reviewed matrix and access regression evidence attached.

### P02 · Verify RTDB privacy and resource visibility

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P0, 3 hours.
- Evidence and requirement — Rules grant broad resource feed reads, with moderation visibility filtered in the UI.
- Relevant paths — database.rules.json, src/lib/rtdb-service.js, src/app/resources/ResourcesClient.jsx.
- Implementation — Review collection visibility and private workflow access. Implement appropriate paths and checks with Nagaraj.
- Acceptance — Normal member, owner and reviewer visibility matches the approved data model. Private account and conversation data remain scoped.
- Tests — Run emulator rules, owner CRUD and privacy regressions.
- Dependencies — Coordinate N05 and P01.
- Suggested commit — fix(rtdb): enforce reviewed resource visibility.
- Definition of Done — Reviewed rules and scoped emulator report.

### P03 · Verify Firebase sign-in and recovery on allowed domains

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P1, 2 hours.
- Evidence and requirement — Google popup, live inbox links and live two-account tests lack current evidence.
- Relevant paths — src/app/login/page.jsx, src/app/profile/ProfileClient.jsx, src/context/AuthContext.jsx, docs/FIREBASE-ACTIVATION-GUIDE.md.
- Implementation — Use authorized demo identities and domain. Exercise Google, verification, reset and isolated reminder CRUD.
- Acceptance — Document each expected result and clean up synthetic records only if authorized.
- Tests — Emulator first, then approved live manual flows.
- Dependencies — P01, P02, approved test access.
- Suggested commit — docs(auth): record controlled Firebase verification.
- Definition of Done — Redacted evidence and domain/owner sign-off captured.

### P04 · Make administrative role provisioning reproducible

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P0, 2 hours.
- Evidence and requirement — Provisioning script imports a missing operator dependency. Link/revoke behavior needs verification.
- Relevant paths — scripts/set-firebase-role.mjs, src/app/admin/AdminClient.jsx, src/lib/rtdb-service.js.
- Implementation — Design an approved operator setup, explain role synchronization and validate linkage in the emulator.
- Acceptance — A clean operator environment can provision, link, unlink and revoke authorized roles predictably.
- Tests — Isolated install/setup and role lifecycle regression.
- Dependencies — P01, dependency approval if needed.
- Suggested commit — fix(admin): document reproducible role provisioning.
- Definition of Done — Operator runbook, guarded setup and reviewed evidence.

### P05 · Verify admin import, rollback and demo isolation

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P1, 2 hours.
- Evidence and requirement — Current proof covers fixtures and simulated deletion. Full admin operations risk shared data.
- Relevant paths — src/app/admin/AdminClient.jsx, src/lib/rtdb-service.js, scripts/import-real-campus-cli.mjs, scripts/seed-demo-cli.mjs.
- Implementation — Use isolated fixtures to preview, rerun, remove demo records and rollback. Compare protected before/after counts.
- Acceptance — Idempotent import and demo removal preserve real/sentinel records and retain an auditable rollback.
- Tests — Run demo suite and an emulator workflow with non-PII data.
- Dependencies — P02, N03.
- Suggested commit — test(admin): verify isolated demo and import rollback.
- Definition of Done — Scoped runbook and before/after emulator report.

### P06 · Add pull-request CI with no production credentials

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P1, 2.5 hours.
- Evidence and requirement — The repo has no tracked GitHub Actions workflow. Local test tooling needs pinned runtime.
- Relevant paths — package.json, package-lock.json, firebase.json, tests/, planned .github/workflows/.
- Implementation — Pin Node and supported Java, add lockfile install, lint/build/offline suites and isolated rules job. Gate browser job on K07.
- Acceptance — CI publishes check results and uses synthetic configuration across forks and PRs.
- Tests — Run workflow on a genuine PR after approval.
- Dependencies — K07 for browser job.
- Suggested commit — ci: verify Campusmate with isolated test services.
- Definition of Done — Required checks and setup notes reviewed.

### P07 · Prepare and verify approved deployment

- Assignee **@prashant56sp20301493-hub**, branch **prashant**, P0, 2 hours.
- Evidence and requirement — Current build succeeds with dummy settings. Institutional assets, real provider config and permission remain release gates.
- Relevant paths — next.config.mjs, .env.example, docs/CODEX-DEPLOYMENT-PLAN.md.
- Implementation — Select a publishable data configuration, establish Vercel/authorized domains, and plan rollback under owner approval.
- Acceptance — Preview and production targets are separated, account flows verified and approved URL recorded.
- Tests — Clean build and approved deployment smoke after gates.
- Dependencies — P03, N01, N03, K01, P06.
- Suggested commit — docs(release): specify approved demo and rollback checks.
- Definition of Done — Release checklist signed off and deployment only when approved.

## Nagaraj · 16.5 estimated hours

### N01 · Restore navigation with missing map images

- Assignee **@NagarajPai21**, branch **nagaraj**, P0, 3 hours.
- Evidence and requirement — Untracked worktree change removes fallback and clean build returns 404 for campus images.
- Relevant paths — src/app/navigation/NavigationClient.jsx, src/lib/campus-nav-data.js, .gitignore.
- Implementation — Preserve current work and add approved schematic/empty states and safe aspect ratio. Check hero and optional photos.
- Acceptance — Navigation still surfaces corridor/routes when the restricted map imagery is absent. Images degrade cleanly.
- Tests — Browser clean-checkout smoke and graph suite.
- Dependencies — Coordinate P07 and asset owner.
- Suggested commit — fix(navigation): support asset-free campus maps.
- Definition of Done — Reviewed fallback and clean-checkout evidence.

### N02 · Improve room and laboratory finder verification

- Assignee **@NagarajPai21**, branch **nagaraj**, P1, 2 hours.
- Evidence and requirement — Room IDs and graph pass. Finder filters and ambiguous names need browser coverage.
- Relevant paths — src/app/navigation/NavigationClient.jsx, tests/navigation-corridor-validation.test.mjs, tests/e2e-real-campus.mjs.
- Implementation — Review campus search, filters, deep links and unverified-room messages.
- Acceptance — Leading zeros, duplicate labels, invalid targets, cross-floor links and empty filters behave predictably.
- Tests — Dataset, graph and clean browser fixture checks.
- Dependencies — N01, K07.
- Suggested commit — test(navigation): verify room and lab search flows.
- Definition of Done — Supported filters, fixture proofs and UX changes reviewed.

### N03 · Review campus and faculty data with institution

- Assignee **@NagarajPai21**, branch **nagaraj**, P0, 3 hours.
- Evidence and requirement — Six conflicts, missing staff boards, physical graph gaps and asset permission remain.
- Relevant paths — src/lib/real-campus-data.js, src/lib/campus-nav-data.js, docs/ONSITE-VERIFICATION-CHECKLIST.md.
- Implementation — Agree scope and owner sign-off; record unresolved surveyed data and a sanitized release option.
- Acceptance — All approved assets/fields have provenance. Unconfirmed data stays flagged and excluded where needed.
- Tests — Dataset validation plus onsite checks when available.
- Dependencies — Institutional approval.
- Suggested commit — docs(campus): register provenance and publication decisions.
- Definition of Done — Signed scope or explicitly approved sanitized release package.

### N04 · Verify faculty directory and linked availability

- Assignee **@NagarajPai21**, branch **nagaraj**, P1, 2 hours.
- Evidence and requirement — Count reconciliation is verified in data. Directory filters and live status presentation need browser replay.
- Relevant paths — src/app/faculty/FacultyClient.jsx, src/app/faculty-portal/FacultyPortalClient.jsx, src/lib/rtdb-service.js.
- Implementation — Validate teaching/leadership/support grouping and missing-data labels. Replay linked faculty update with student observer.
- Acceptance — Correct counts and availability changes; demo labels remain distinct.
- Tests — Test directory filters and emulator role/availability cases.
- Dependencies — P04, N03.
- Suggested commit — test(faculty): verify directory filters and availability sync.
- Definition of Done — Role and filter evidence reviewed.

### N05 · Harden resource previews and mobile reading

- Assignee **@NagarajPai21**, branch **nagaraj**, P1, 2 hours.
- Evidence and requirement — External embedding and narrow viewports vary. Private PDF publication requires review.
- Relevant paths — src/app/resources/ResourcesClient.jsx, src/lib/rtdb-service.js, public/sample-resources/.
- Implementation — Validate local PDF preview, safe external links, restrictions and keyboard fallback with Prashant.
- Acceptance — Bundled previews work, unembeddable links have a clear safe action and policy aligns with moderation.
- Tests — Verify desktop/mobile preview and allowed/blocked link behavior.
- Dependencies — P02, K07.
- Suggested commit — fix(resources): improve safe previews and fallback.
- Definition of Done — Reviewed mobile and link matrix.

### N06 · Fix community impact overflow and verify responsive shell

- Assignee **@NagarajPai21**, branch **nagaraj**, P1, 2 hours.
- Evidence and requirement — Local Chromium smoke observed 66px horizontal overflow on /impact at 320px.
- Relevant paths — src/app/impact/page.jsx, src/components/AppShell.jsx, src/app/globals.css.
- Implementation — Identify overflow in layout. Repair and check primary public/protected screens at phone, tablet and desktop widths.
- Acceptance — No horizontal document overflow at 320, 768 and 1440px in the tested layouts.
- Tests — Playwright viewport checks and manual visual walk-through.
- Dependencies — K07 for regression integration.
- Suggested commit — fix(ui): prevent impact page overflow on narrow screens.
- Definition of Done — Before/after viewport evidence in PR.

### N07 · Audit keyboard and screen-reader operation

- Assignee **@NagarajPai21**, branch **nagaraj**, P1, 2.5 hours.
- Evidence and requirement — Interactive maps and dialogs need focus and nonvisual verification.
- Relevant paths — src/components/CorrectionModal.jsx, src/components/AppShell.jsx, src/app/navigation/NavigationClient.jsx, src/app/resources/ResourcesClient.jsx.
- Implementation — Review focus entry/return, Escape, live updates, buttons, contrast and map list alternatives.
- Acceptance — A user can complete core campus lookup and feedback by keyboard and receive meaningful announcements.
- Tests — Keyboard navigation and screen-reader run with recorded steps.
- Dependencies — N01, coordinate N05.
- Suggested commit — fix(a11y): improve keyboard access to campus workflows.
- Definition of Done — Manual evidence and applicable regressions reviewed.

## Kavan · 16 estimated hours

### K01 · Validate Gemini configuration and grounding

- Assignee **@Kavan111**, branch **kavan**, P1, 2 hours.
- Evidence and requirement — LangChain invocation exists. Current model, quota and citation quality need controlled live evidence.
- Relevant paths — src/lib/gemini-assistant.js, src/lib/assistant-context.js, src/app/api/assistant/route.js.
- Implementation — Use a sanctioned free-tier project and synthetic prompts after privacy approval. Capture fallback and sourced answers.
- Acceptance — Configured model works for campus prompts and responds appropriately to unknown details and quota limits.
- Tests — Offline helper suite and a small approved live smoke.
- Dependencies — P01 and institutional approval of the assistant audience/data policy.
- Suggested commit — test(ai): verify grounded Gemini responses.
- Definition of Done — Redacted provider/model evidence and failure matrix.

### K02 · Harden assistant budgets and request handling

- Assignee **@Kavan111**, branch **kavan**, P1, 3 hours.
- Evidence and requirement — Local rate limits reset with instances and actual byte limit follows body read.
- Relevant paths — src/app/api/assistant/route.js, src/lib/assistant-rate-limit.js, tests/assistant-security.test.mjs.
- Implementation — Review platform body cap and a project-wide quota strategy. Preserve per-UID messaging and safe errors.
- Acceptance — Oversized input is bounded and demo quota stays controlled across instances.
- Tests — Offline boundary tests and modeled concurrency.
- Dependencies — P01, deployment/runtime scope.
- Suggested commit — fix(ai): enforce assistant request and quota budgets.
- Definition of Done — Reviewed tests and quota tradeoffs documented.

### K03 · Test weather cache, failure and refresh behavior

- Assignee **@Kavan111**, branch **kavan**, P1, 2.5 hours.
- Evidence and requirement — Weather uses real upstream but no dedicated current unit/handler test was found.
- Relevant paths — src/app/api/weather/route.js, src/lib/weather.js, src/components/CampusWeatherCard.jsx.
- Implementation — Add deterministic upstream fixtures for success, empty response, timeout, cooldown and cache expiry. Confirm attribution.
- Acceptance — Fresh and stale states render correctly and verified live smoke uses a single eligible call.
- Tests — Mocked route/browser cases plus permitted live response.
- Dependencies — K07 for browser integration.
- Suggested commit — test(weather): cover caching and upstream failures.
- Definition of Done — Weather test report and attribution checked.

### K04 · Verify reminder and announcement workflows

- Assignee **@Kavan111**, branch **kavan**, P1, 2 hours.
- Evidence and requirement — Rules pass CRUD, but browser calendar, user filters and realtime reads need current replay.
- Relevant paths — src/app/reminders/RemindersClient.jsx, src/app/announcements/AnnouncementsClient.jsx, tests/e2e-emulator.mjs.
- Implementation — Replay create/edit/complete/delete and read markers using a local two-user fixture.
- Acceptance — Calendars, lists and read indicators remain consistent after refresh and a second session.
- Tests — Emulator browser workflow and rules regression.
- Dependencies — P02, K07.
- Suggested commit — test(utilities): verify reminders and announcement states.
- Definition of Done — Replay evidence records both roles and calendar behavior.

### K05 · Verify Lost & Found and assistance state changes

- Assignee **@Kavan111**, branch **kavan**, P1, 2 hours.
- Evidence and requirement — Rules test participant protection and contention. Current browser workflow coverage is pending.
- Relevant paths — src/app/lost-found/LostFoundClient.jsx, src/app/hostel-assistance/HostelAssistanceClient.jsx, src/lib/rtdb-service.js.
- Implementation — Replay claims, recovery, accepted assistance, expense notes and messages in the emulator.
- Acceptance — Authorized participants see correct transitions and receive clear error feedback.
- Tests — Concurrent fixture coverage and mobile browser run.
- Dependencies — P02, K07.
- Suggested commit — test(utilities): cover claims and assistance transitions.
- Definition of Done — No live records used and reviewed test output.

### K06 · Verify notification inbox lifecycle

- Assignee **@Kavan111**, branch **kavan**, P2, 1.5 hours.
- Evidence and requirement — Dedicated inbox and badge are implemented. Synchronization and filter behavior need a current replay.
- Relevant paths — src/app/notifications/NotificationsClient.jsx, src/components/AppShell.jsx, src/lib/rtdb-service.js.
- Implementation — Replay menu/inbox state, role-scoped events, filters and mark-one/mark-all including reload.
- Acceptance — Badge and inbox stay in sync with live subscribed fixture data.
- Tests — Emulator browser and user isolation check.
- Dependencies — P02, K07.
- Suggested commit — test(notifications): verify inbox and badge synchronization.
- Definition of Done — Evidence includes per-user read state and reload.

### K07 · Make browser regression suites portable

- Assignee **@Kavan111**, branch **kavan**, P0, 3 hours.
- Evidence and requirement — Playwright bundled Chromium is missing here and some suites assume operator paths or private assets.
- Relevant paths — tests/e2e-emulator.mjs, tests/e2e-phase10c.mjs, tests/e2e-real-campus.mjs, tests/e2e-full-phase10b.mjs, tests/e2e-phase10b.mjs.
- Implementation — Centralize supported browser/backend config, explicit emulator safety checks, output folder and network mocks.
- Acceptance — Runs on clean CI with synthetic records and no live secrets, no edits outside artifact directory, and documented asset assumptions.
- Tests — Run smoke and full emulator E2E from clean environment.
- Dependencies — P06 CI integration, coordinate N01.
- Suggested commit — test(e2e): make emulator browser regression portable.
- Definition of Done — CI-compatible run with reviewed test and artifact scope.
