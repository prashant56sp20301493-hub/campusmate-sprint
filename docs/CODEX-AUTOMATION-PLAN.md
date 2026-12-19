# Proposed GitHub Actions and Codex automations

No workflows, schedules or hosted checks were created or enabled in Phase 0.

| Proposed automation | Trigger and behavior | Production credentials |
| --- | --- | --- |
| Static and package checks | PR and main push. Pin Node >=24.12 within the agreed LTS, install from lockfile, run lint and verify manifest consistency. | None |
| Production build | PR and main push. Synthetic Firebase-shaped settings and no Gemini key. Ensure output includes 24 app routes and acknowledge Next framework routes. | None |
| Geometry and data | Run test:nav, dataset validity and demo isolation. The current test:campus asserts locally held image existence. Split data-only checks from optional approved asset fixtures before making it required on public checkout. | None |
| Firebase Rules | Dedicated job with compatible Java, pinned CLI, loopback emulator and demo project ID. Run npm run test:rules, preserve summary and resolve teardown exit handling. Give CI no firebase deploy privileges. | None |
| Assistant security | Run test:assistant and future mocked handler regressions. Use fake fixtures and controlled result sets. | None |
| Browser regression | Install pinned Playwright browser for CI after approval. Use Auth/RTDB emulator and stub Gemini/Open-Meteo. Include a clean-assets build mode and axe or manual accessibility evidence once agreed. | None |
| Pull request monitoring | Report authentic reviewer/check/approval state, changed code ownership and open threads. Query using least-privilege GitHub context or authorized Codex connector. | GitHub metadata access only |
| Issue progress monitoring | Daily summary during sprint of assigned work, missing reviewers, blocked dependencies and actual delivery. Prefer task result in workspace and ask before sending messages elsewhere. | GitHub metadata access only |
| Merge conflict detection | Check GitHub mergeability on PR events and when main changes. Surface shared-file conflicts for human resolution. | Automatic repo read access |
| Secrets and artifact check | Detect recognized secrets and disallowed paths in PR diff and baseline history. Emit paths/category only. Block upload of institutional images until published scope is approved. | None for local scanner, GitHub feature eligibility varies |
| Release readiness report | Collect checks, branch/PR state, data approval, provider/manual verification and rollout decision. Trigger on request or daily until submission with owner approval. | Metadata access only; live provider checks separate |

### Inputs and isolation

Place PR jobs in a read-only context with minimal contents permissions. Use synthetic tests that cannot target the live project, a separate fixture namespace and local emulator ports, skip service-account setup, disable paid or production integrations in CI, and redact artifact paths/contents. Run optional live smoke later through an explicitly approved environment with secret scoping, reviewed account access and limited request budgets. Codex automation can summarize and flag status once authorizations exist. Keep merges, rules publication, live imports, deployment and outbound notifications manual unless explicitly authorized.
