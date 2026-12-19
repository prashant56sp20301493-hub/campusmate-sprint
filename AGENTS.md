# Campusmate project instructions

- Work from C:/Users/Prash/Desktop/Campusmate. The ignored campusmate/ directory is the separate legacy Next.js/Prisma project. Root prisma/ is inactive, untracked legacy residue at Phase 0.
- Campusmate is Sahyadri College’s Tech Sprint 2.0 campus-assistance app. Preserve the existing implementation. Use JavaScript and JSX for application code.
- Next.js App Router and React run the UI and route handlers. AuthContext owns Firebase client identity. Firebase RTDB rules enforce data access. LangChain calls Gemini on the server. The weather route proxies Open-Meteo. Campus datasets and graph utilities are in src/lib.
- Key paths include src/app, src/components, src/context, src/lib, tests, scripts, public/sample-resources, WIREFRAME and docs.
- Use the lockfile and Node 24.12+ for the full toolchain. Main commands are npm run dev, npm run lint, npm run build, npm run test:nav, npm run test:campus, npm run test:assistant and node tests/demo-isolation-and-roles.test.mjs. Run npm run test:rules only with a verified local RTDB emulator and a demo project. See the test report for browser and asset caveats.
- Keep stable integration on main. Prashant (prashant56sp20301493-hub) owns prashant, Nagaraj (NagarajPai21) owns nagaraj and Kavan (Kavan111) owns kavan. Use each contributor’s own Git identity, scoped commits, reviewed PRs and CI.
- Keep secrets, private assets, screenshots with personal data, exports and the legacy repo out of commits. Keep GEMINI_API_KEY server-side. Review Auth, page guards and RTDB rules together when changing permissions. Use synthetic fixtures and separate emulator targets for tests.
- Use only github.com/prashant56sp20301493-hub/Campusmate for current sprint work. Preserve existing worktree edits and genuine authorship. The submission deadline is December 19, 2026, 7:00 PM IST. Run locally for demonstration and submission. Deployment, paid billing and live Firebase mutations are outside the sprint.

Resume from [sprint execution status](docs/SPRINT-EXECUTION-STATUS.md). Review the [architecture](docs/CODEX-ARCHITECTURE.md), [audit](docs/CODEX-PROJECT-AUDIT.md), [features](docs/CODEX-FEATURE-INVENTORY.md), [tests](docs/CODEX-TEST-REPORT.md) and current [contribution guide](CONTRIBUTING.md).
