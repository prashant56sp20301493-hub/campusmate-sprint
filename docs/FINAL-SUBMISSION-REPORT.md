# Campusmate submission report

Sahyadri College Tech Sprint 2.0. The execution brief sets the submission deadline at 7:00 PM IST on 19 December 2026. The submission is for a local demonstration. This report records the current workspace and the phase evidence available for submission.

## Repository and delivery

| Item | Evidence |
| --- | --- |
| Authorized repository | [prashant56sp20301493-hub/Campusmate](https://github.com/prashant56sp20301493-hub/Campusmate), public, default branch `main`. Confirmed authenticated owner and collaborator access for Nagaraj and Kavan. |
| Published stable baseline | [main](https://github.com/prashant56sp20301493-hub/Campusmate/tree/main) at the original import d953196d3b5ab67c4785325ae42e56376a76c18b, with 143 tracked files. |
| Latest heads and hosted CI | Verified personal branches and the owner-authorized CI commit. See [execution status](SPRINT-EXECUTION-STATUS.md) for current refs and [Actions](https://github.com/prashant56sp20301493-hub/Campusmate/actions) for hosted verification. |
| Team branches and 21 issues | Seven confirmed owner assignments per member. [Issue and board record](GITHUB-ISSUES-AND-BOARD.md) |
| Board, milestones and labels | Three milestone IDs and 16 required labels verified. See [execution status](SPRINT-EXECUTION-STATUS.md) for board verification. |
| Individual work, review and integration | Original import is established. Authored follow-up commit, PR, review, merge and conflict evidence must come from the actual participants and repository. [Contribution record](TEAM-CONTRIBUTIONS.md) |

## Quality evidence

- Phase 0 local lint and isolated production build passed. The navigation suite passed 8/8, campus data 7/7 against local assets, assistant helpers 7/7 and demo isolation 6/6.
- The RTDB emulated assertion subprocess passed 12/12. Its wrapper reported a shutdown error. The isolated local HTTP check matched 23/23 expected statuses. An isolated Phase 10C adaptation passed faculty portal routing, notifications, profile bio and reauthentication UI, faculty counts, admin preview and the linking controls after correcting its fixture. The broader browser suite reached admin before stopping on a stale locator. See the [test report](CODEX-TEST-REPORT.md) for scope and diagnostics.
- The weather handler passed six mocked upstream checks. Current live Open-Meteo verification was blocked. Gemini’s LangChain adapter and grounding code are present, with offline test evidence. A current live Gemini request remains separate from those results.
- Software graph validation covered 152 indoor nodes, 360 directed edges and 9,772 sampled corridor points. Onsite accuracy and the six room-label conflicts remain open. Review institutional asset and data permissions before distributing material. [Project audit](CODEX-PROJECT-AUDIT.md) · [Security audit](CODEX-SECURITY-AUDIT.md)

## Assignment evaluation

| Criterion | Implementation and verification | Remaining limitation | Estimate and confidence |
| --- | --- | --- | --- |
| Firebase Authentication and RTDB CRUD (20) | Registration, sessions, personal CRUD and privileged flows use AuthContext, protected pages, RTDB service and database.rules.json. The demo emulator validated rules and user boundaries. | Confirm Google popup, recovery and verification mail, supported role provisioning and live two-account isolation with authorization. | 17–18, medium-high local confidence |
| Public REST API (10) | The Next.js weather route and weather widget normalize Open-Meteo fields, serve cache and stale data and display forecasts. The mocked handler verified six conditions. | Current upstream success requires a permitted network and normal app response. | 8.5–9.5, medium-high implementation confidence |
| Gemini and LangChain (15) | Server assistant route calls the LangChain Gemini adapter with campus context and deterministic routes. Offline checks exercised privacy filters, response parsing and access-related helpers. | Approved live model and quota verification remain open. | 12.5–14, medium confidence |
| UI, React Context and Git practices (5) | JS/JSX, AuthContext, responsive modules, assumptions, design system and retrospective wireframes. The local import is tracked. | Independent contribution, collaboration and CI evidence require verification. | 2–3, medium confidence |
| **Total (50)** | Current engineering estimate | Faculty grading may differ. | **40–44.5**, midpoint rounded to **43/50** |

The [rubric audit](CODEX-ASSIGNMENT-EVALUATION.md) records the basis for the estimate. Project assumptions, design artifacts and retrospective timing are documented in the [README](../README.md).

## Local demonstration and submission gates

1. Use the demo configuration and run `npm run dev`. Open the local URL printed by Next.js, normally `http://localhost:3000`. Verify the emulator target before any write.
2. Present protected login, private reminder CRUD, campus route search, bundled resources, and the weather and assistant integrations. Name the difference between live calls, mocks and emulated data. Use the [presentation and viva guide](FINAL-PRESENTATION-AND-DEMO.md).
3. Attach the actual repository and collaboration evidence to the submission when verified. If repository access, publication permission or teammate participation is still pending, report those items as open. The [execution status](SPRINT-EXECUTION-STATUS.md) tracks final verification and blockers.
