# Contributing to Campusmate

Start from the [authorized Campusmate repository](https://github.com/prashant56sp20301493-hub/Campusmate) after the owner verifies the baseline and the personal branches. Use Node.js 24.12 or newer, the lockfile and the [local setup](README.md#setup-instructions).

| Contributor | Personal branch | Working area |
| --- | --- | --- |
| Prashant, prashant56sp20301493-hub | `prashant` | Authentication, RTDB policy, administration, CI and integration |
| Nagaraj, NagarajPai21 | `nagaraj` | Campus navigation, resources, faculty and frontend |
| Kavan, Kavan111 | `kavan` | AI, weather, student workflows and regression |

1. Confirm your GitHub account and repository-specific Git identity before authoring or publishing. Use your connected email or GitHub-provided noreply address. Clone independently where possible.
2. Pick one assigned issue and coordinate changes to shared files before editing. Firebase policy and AuthContext belong to Prashant, shared UI and map contracts to Nagaraj, and operator-compatible mocks and regression fixtures to Kavan. Coordinate package, lockfile, layout and documentation changes with the affected owners.
3. Keep changes scoped to genuine work. Run the relevant checks from the [setup instructions](README.md#setup-instructions). Record the command, outcome, fixture target and remaining limitations.
4. Inspect the diff before committing. Commit under your own identity, link the actual issue and push your personal branch. Keep credentials, ignored maps and private screenshots out of the diff.
5. Open a substantive PR to `main`. Include scope, test evidence, limitations and issue links. Kavan reviews Prashant’s PR, Prashant reviews Nagaraj’s PR and Nagaraj reviews Kavan’s PR. Each reviewer owns their own feedback and approval.
6. Update from `main` when necessary, resolve genuine conflicts with the affected owner and rerun checks. Keep all three personal branches after verified merges. Preserve original commit authorship.

Use a loopback Firebase emulator and generated sample records for fixtures. Confirm both the demo project and the target before testing writes. Keep production credentials and institutional assets local. The sprint deliverable runs locally.
