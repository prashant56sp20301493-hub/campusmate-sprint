# Campusmate project context

Captured 19 December 2026 IST against the active local worktree. The Phase 0 brief used 20 December at 11:59 PM IST. The current submission deadline is 19 December at 7:00 PM IST, with local demonstration as the target. See [sprint execution status](SPRINT-EXECUTION-STATUS.md). Campusmate centralizes navigation, academic resources, faculty availability, student utilities and institutional help. The workspace root is the top-level Campusmate checkout. Package campusmate 2.0.0 is the active Next.js application. The ignored nested campusmate/ has its own Git top level, TypeScript App Router, Prisma/Docker, snapshots and separate agent instructions. Root prisma/ has an untracked schema, seed.ts and migration lock, with no application imports or Prisma dependencies.

| Team | GitHub | Planned branch |
| --- | --- | --- |
| Prashant, owner | prashant56sp20301493-hub | prashant |
| Nagaraj | NagarajPai21 | nagaraj |
| Kavan | Kavan111 | kavan |

## Recovered development sequence

| Evidence in repository | What survives in current source |
| --- | --- |
| README, PRODUCT-ASSUMPTIONS, SPRINT-ROADMAP, initial FEATURE-INVENTORY | Campus help evolved from a local community prototype to a Firebase-based sprint app. Root package has no PostgreSQL, Docker or Prisma dependency. |
| FIREBASE-MIGRATION-PLAN, FIREBASE-DATABASE-STRUCTURE, FIREBASE-SECURITY-RULES, DEMO-TESTING and TESTING-CHECKLIST | Phases 5–6B brought AuthContext, RTDB migration, scoped demo records, protected workflows and emulator coverage. |
| PHASE-7-VERIFICATION and FIREBASE-ACTIVATION-GUIDE | Prior authors report live activation, incident recovery and revocation of a temporary key, administrator provisioning and smoke verification. Current rules have regression coverage. Provider, two-account isolation and inbox checks still need fresh evidence. |
| PHASE-8-VERIFICATION | Open-Meteo server proxy and dashboard weather widget exist. Historical live weather result is separate from this run. |
| PHASE-9-VERIFICATION and AI-ASSISTANT | Gemini, LangChain message construction, local privacy filtering, structured results, deterministic route context and quota control exist. Current test suite asserts helper behavior without network. |
| REAL-CAMPUS-DATA and ONSITE-VERIFICATION-CHECKLIST | Main Building floor/room graph, photos held locally, faculty extraction and six conflicts. Graph passes local tests. Onsite accuracy, missing faculty boards and separate indoor surveys remain open. |
| FINAL-PROJECT-VERIFICATION | Phase 10B reports live import, prior access checks, local image coverage, live assistant questions and browser evidence. Firebase state and historical screenshots were not independently revalidated as live in Phase 0. |
| FINAL-FEATURE-INVENTORY | Phase 10C added faculty portal, profile editing, notifications, faculty linking, demo preview and reconciled faculty UI. The corresponding routes and actions exist. Phase 0 records its own verification and checks the removed navigation image fallback. |
| TECH-SPRINT-2-PERFORMANCE-REPORT, FINAL-PRESENTATION-AND-DEMO, final-demo and GITHUB-ISSUES-AND-BOARD | Retrospective rubric and demo plans, team placeholders and proposed issues. The local baseline commit and current brief supersede the reported empty Git history, earlier roster assumptions and “create repository” plan. |
| DESIGN-SYSTEM, WIREFRAME, SECURITY-CHECKLIST | Design tokens and retrospective wireframes exist. Institutional/privacy exclusions remain relevant. The referenced project-specific Antigravity artifact directory contains 39 PNGs, with no plans or handover notes there. Screenshot references and historical numbers are contextual evidence. |

## Status and next handoff

The worktree is a developed application with local verification and release gates. Phase 0 adds documentation only. Start approved Phase 1 by checking remote metadata privately, preserving the existing snapshot and local edits, agreeing on a publishable campus-data view and restoring safe map degradation. Confirm role-policy alignment, browser test portability and reproducible CI before a stable push or release. Reserve live Auth and Gemini checks for a controlled demo with separate approval.

Read the [audit](CODEX-PROJECT-AUDIT.md), [security review](CODEX-SECURITY-AUDIT.md), [test report](CODEX-TEST-REPORT.md), [team issues](CODEX-TEAM-ISSUES.md) and [deployment plan](CODEX-DEPLOYMENT-PLAN.md).
