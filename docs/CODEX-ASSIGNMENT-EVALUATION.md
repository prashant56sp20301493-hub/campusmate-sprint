# Tech Sprint 2.0 assignment evaluation

Basis is the rubric supplied in the Phase 0 brief and the existing project performance report. A standalone authoritative assignment sheet was not located among active tracked materials. The estimates assume the supplied rubric weights, credit implemented flows, and discount for verification, process and release gaps. Faculty grading may differ.

| Criterion | Required and existing evidence | Remaining gap and improvement | Estimate | Confidence |
| --- | --- | --- | ---: | --- |
| Firebase Auth + RTDB CRUD (20) | AuthContext, login/register/profile, protected pages, RTDB service and rules. Current rules child passed 12/12 on demo emulator including owner CRUD. Prior live verification historical. | Record authorized Google popup, reset/verify inbox and live two-account isolation. Align claims/suspension and solve operator provisioning. | 17–18 | Medium-high for code and local rules, medium for live |
| Public REST API (10) | Weather route and CampusWeatherCard use Open-Meteo, with cache/TTL, attribution, timeout and forecasts. Current app handler mock passed six checks. Prior report records live output. | Capture one current normal response through the app and convert the Phase 0 smoke to a reproducible browser/handler regression. | 8.5–9.5 | Medium-high for implementation, medium for live |
| Gemini and LangChain chatbot (15) | AssistantClient, server route, real LangChain ChatGoogleGenerativeAI invocation, structured output, current 7/7 local assistant assertions. | Confirm configured model and project quota in approved smoke; show grounded paths, privacy and safe failure. Review access policy and when AI can be enabled. | 12.5–14 | Medium |
| UI, Context and Git practice (5) | React Context and reusable responsive UI, JS/JSX, assumptions and retrospective wireframes, one real baseline commit. | Have each student review and author genuine work, then document assigned issues, branches, reviews and CI. Browser accessibility and integrated deployment evidence pending. | 2–3 | Medium |
| **Total (50)** | Current evidenced readiness | Point estimate **43/50** with a 40–44.5 range. | **40–44.5** | Medium |

## Submission evidence

- PRODUCT-ASSUMPTIONS.md contains product scope with team context. The repository baseline cannot establish which student authored each portion or when. Have contributors review it, update in their own words where appropriate and record authentic commit authorship.
- WIREFRAME includes 14 editable designs, matching PNGs and a combined PDF. DESIGN-SYSTEM describes color, typography, controls and responsiveness. Existing evidence describes the designs as retrospective. Preserve that attribution.
- Root layout uses AuthProvider and application components consume useAuth. Protected pages and roles are supported by current source and tests at the levels stated in the test report.
- A single baseline commit and origin/main tracking exist locally. Hosted issues, personal branches, PRs, reviewers, individual contribution and Project board are unverified. Prepared issue drafts and the workflow document are planning evidence.
- The repo contains presentation and demo outlines. The final rehearsal, approved data, live demo, deployment URL and official submission evidence still need confirmation. Presentation notes describe two presenters historically. Confirm the actual three team members’ roles and any presentation rules with the course instructions.
