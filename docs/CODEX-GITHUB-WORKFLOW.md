# GitHub collaboration readiness and workflow

This is the Phase 0 snapshot. The current target, publication evidence, issue assignments and active workflow are in [sprint execution status](SPRINT-EXECUTION-STATUS.md) and the [contribution guide](../CONTRIBUTING.md).

## Observed state

| Item | Evidence |
| --- | --- |
| Root and active branch | C:/Users/Prash/Desktop/Campusmate, main tracking origin/main. Git reports 0 ahead/0 behind against cached ref. |
| History | One reachable baseline, d953196, “chore: import existing Campusmate Sprint 2.0 application”. Author and committer name correspond to Prashant’s public GitHub username. No additional contributions are established. |
| Branches | main and cached origin/main only. prashant, nagaraj and kavan are planned. |
| Remote | The origin URL matches the expected prashant56sp20301493-hub/campusmate-sprint repository. Cached origin/main at the baseline is evidence of apparent prior publication/tracking. |
| Remote verification | git ls-remote failed DNS resolution. Public web access did not retrieve repository metadata. gh is unavailable in this shell. Credential helper is manager, which does not establish GitHub auth. |
| Hosted readiness | Visibility, default branch, remote commits/branches, collaborators, issues, PRs, Project board, branch protection and Actions run state remain unverified. No tracked .github workflow. |
| Local settings | core.autocrlf=true. Use the established Git identity for the active repo and configure each clone separately. Credentials are never copied into docs. |

At audit start, 15 tracked files were modified. Files are .gitignore, PRODUCT-ASSUMPTIONS.md, README.md, docs/{FIREBASE-ACTIVATION-GUIDE,GITHUB-ISSUES-AND-BOARD,PHASE-7-VERIFICATION,PHASE-8-VERIFICATION,PHASE-9-VERIFICATION,SPRINT-ROADMAP,TESTING-CHECKLIST}.md, scripts/{import-real-campus-cli,seed-demo-cli}.mjs, src/app/navigation/NavigationClient.jsx and tests/{assistant-security.test,real-campus-validation.test}.mjs. Untracked prisma/ has three files. The Phase 0 outputs are the new AGENTS.md and 11 CODEX documents. Root and nested Git are distinct.

## Approved baseline plan

1. Owner verifies repository URL, visibility, default branch, current HEAD, branches and membership in a signed-in GitHub session or authenticated read-only CLI. Verify PR, Actions, issues and Project settings. Capture only public/permitted metadata.
2. Compare current remote main to local d953196 and existing working tree. If remote already contains the baseline, preserve it and prepare reviewed follow-up commits. If remote is empty and push is separately approved, publish reviewed stable main. If divergence exists, coordinate a normal integration and preserve history.
3. Review staged paths explicitly against the [security audit](CODEX-SECURITY-AUDIT.md). Confirm active baseline excludes secrets, ignored real campus assets, Prisma residue, private screenshots and sensitive history. Review retained room/faculty data for publication. Run clean build, tests and sanitized map smoke before marking baseline stable.
4. After approval, create prashant, nagaraj and kavan from the chosen main tip. Confirm collaborator access. Create/assign the [21 reviewed draft issues](CODEX-TEAM-ISSUES.md), then link them to a Project with Backlog, Ready, In Progress, Review and Done.
5. Teammates clone the official repo, check out their branch, set their own Git name/email in that clone and verify author information before committing. Implement assigned issues and make genuine scoped commits with issue linkage.
6. Push each personal branch and open a PR targeting main. Set a reviewer and record reproducible proof. Use draft PRs while open work remains. Require review and relevant green checks before merging.
7. If main moved, update from main, resolve genuine conflicts with the other owner and rerun tests. Merge reviewed PRs according to agreed host settings. Preserve commit authorship and synchronize all personal branches from main after each integration batch.
8. Run final regression on integrated main. Rehearse with approved accounts/demo data and obtain release approval. Deploy via the [release checklist](CODEX-DEPLOYMENT-PLAN.md).

## Ownership and integration order

| Shared surface | Primary coordinator | Coordination |
| --- | --- | --- |
| AuthContext, auth routes, Firebase service and rules | Prashant | Kavan supplies utilities/assistant policy constraints and Nagaraj supplies resource/faculty flows. Land policy PR first. |
| rtdb-service.js | Prashant | Divide by function/path. Agree schema/permissions before simultaneous edits and include fixture updates in same PR. |
| Navigation, faculty datasets, map UI, styling | Nagaraj | Schedule sanitize/fallback early. Kavan consumes graph exports in assistant context. |
| AppShell, layout and shared dialogs | Nagaraj | Kavan coordinates alerts; Prashant coordinates auth/role visibility. Avoid broad external formatting churn. |
| Assistant, weather, utilities and browser fixtures | Kavan | Confirm P06 CI interface with Prashant. Coordinate protected test data and map fixtures with both. |
| package and lockfile, deployment and workflow | Prashant | Agree dependency changes explicitly and land separately before feature PRs depend on them. |

Use actual reviews and natural conflict resolution. Approved execution starts in Phase 1. No Phase 0 remote mutations were made.
