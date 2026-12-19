# Campusmate presentation and local demonstration

Allow 6–8 minutes for the three presenters. Use the local application and a synthetic Firebase fixture.

## Local preflight

1. From the repository root, install the locked dependencies with `npm ci`. Start the emulators in a separate terminal using `npx --no-install firebase emulators:start --project demo-campusmate --only auth,database`. The configured ports are Auth 9099, RTDB 9000 and emulator UI 4000.
2. For a demo-only app process, set the following variables in the terminal used to launch Next.js. These are synthetic values. Keep any live environment file private.

   ```powershell
   $env:NEXT_PUBLIC_USE_FIREBASE_EMULATOR = 'true'
   $env:FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
   $env:FIREBASE_DATABASE_EMULATOR_HOST = '127.0.0.1:9000'
   $env:NEXT_PUBLIC_FIREBASE_API_KEY = 'demo-emulator-key'
   $env:NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = 'demo-campusmate.firebaseapp.com'
   $env:NEXT_PUBLIC_FIREBASE_DATABASE_URL = 'https://demo-campusmate-default-rtdb.firebaseio.com'
   $env:NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'demo-campusmate'
   $env:NEXT_PUBLIC_FIREBASE_APP_ID = '1:123:web:localtest'
   $env:GEMINI_API_KEY = ' '
   npm run dev
   ```

3. Open `http://localhost:3000` or the port shown in the startup log. Confirm `/api/health` reports the demo project and the local emulator UI sees only synthetic identities and records. Prepare authorized fixtures in the emulator before rehearsing any authenticated steps. Keep a copy of the [test report](CODEX-TEST-REPORT.md) available for workflows whose fresh evidence is mocked, partial or blocked.
4. Allow a live Gemini request only for an approved test with a private server-side key and synthetic question. If Open-Meteo is unavailable, show the error or cached state and cite mocked handler results separately. Use private campus imagery only where its use is authorized. On a clean checkout, show the navigation graph verification and approved alternatives when protected imagery is absent.

---

## Slide-by-Slide Outline (12 Concise Slides)

1. **Title Slide:** Campusmate — *One Campus. One Platform. A Connected Community.* (Sahyadri College of Engineering and Management, Tech Sprint 2.0, Team Names & USNs).
2. **Problem Statement & Inspiration:** Scattered notices, confusing multi-floor corridors/labs, uncoordinated Lost & Found, hostel–day scholar errands, and fragmented campus portals.
3. **Target Users & Product Assumptions:** Hostelers, day scholars, freshers/visitors, faculty & admins *(summarize your team-written `PRODUCT-ASSUMPTIONS.md`!)*.
4. **Retrospective Wireframes:** Show 2–3 highlights from `WIREFRAME/Campusmate-Wireframes-Combined.pdf` (Login, Dashboard, 6-Floor Navigation, Admin).
5. **Design System:** Navy `#0f274a`, Teal `#0d9488`, `#f4f6fa` canvas, responsive `320px–1440px` cards, accessible badges (`DESIGN-SYSTEM.md`).
6. **Architecture & JavaScript stack.** Next.js App Router has 24 application endpoints in the audited build. React Context, Firebase Auth and RTDB support the client workflows. Server routes connect to Open-Meteo and Gemini through LangChain.
7. **Firebase Authentication & Security Rules.** Show three login categories and the default-deny RTDB rules. Cite the emulator result and keep live checks separate.
8. **Real-Time Database CRUD & Campus Modules:** Reminders (full CRUD + Calendar), Academic Resources (6 sample PDFs), Announcements, Lost & Found (private chat), Hostel Assistance (`runTransaction` lock), `/notifications`, `/profile` (bio + reauth password change).
9. **6-Floor Corridor-Validated Navigation & Faculty Availability:** Exact natural aspect ratio SVGs, `152` nodes / `360` edges (`0` wall shortcuts), `40` labs, reconciled `156` real faculty (`123 + 4 + 29`), live `/faculty-portal`.
10. **External Integrations (Open-Meteo + InPulse + Gemini/LangChain.js):** Live campus weather REST API (`10m` cache + forecast), zero-credential InPulse redirect, read-only Gemini AI with PII redaction + deterministic route injection.
11. **GitHub workflow and individual contributions.** Show links confirmed in the [execution status](SPRINT-EXECUTION-STATUS.md). Present each member’s actual work and discuss open collaboration steps.
12. **Limitations and Q&A.** Explain Spark constraints, six room-label conflicts, missing source information and the physical map checks pending. Close with the local demonstration workflow.

---

## Demonstration sequence

### Prashant, identity and Firebase
1. **Landing & 3-Category Login (`/`, `/login`):** Quickly show Student / Faculty & Staff / Administrator tabs (note Admin hides Google Sign-In & self-registration). Demonstrate **Student login mismatch** on Admin tab (or log in cleanly as Student).
2. **Personal reminders (`/reminders`).** Create, read, edit, complete and delete a fixture reminder. Switch to calendar view and explain owner-scoped rules.
3. **Administration (`/admin`).** Show the sample-data preview and faculty linking interface in the emulator. Reviewer-facing evidence and open issues belong in the contribution report.

### Nagaraj, navigation and resources

1. **Campus navigation (`/navigation`).** Find CSE Lab 1 (031) and ENV Lab (321), compare same-floor and cross-floor routing, then show laboratory filtering. Describe the difference between an algorithmic reachability check and a physical survey.
2. **Faculty and resources (`/faculty`, `/faculty-portal`, `/resources`).** With a linked demo faculty identity, demonstrate availability if the preflight succeeds. Open a bundled sample PDF and show the bookmark control.

### Kavan, external services and student workflows

1. **Weather (`/dashboard`).** Show the weather widget. If the provider is reachable, refresh and point out attribution and forecasts. Otherwise show the fallback and explain the recorded mock.
2. **Assistant (`/assistant`).** Use the fixture question “How do I reach the Physics Lab from the main entrance?” in an approved live test. For the offline path, show server integration and assistant test evidence including redaction, route grounding and structured response handling.
3. **Student utilities (`/notifications`, `/profile`).** Show filtering, mark-read and profile reauthentication with the emulator accounts.

## Viva preparation

| Presenter | Question | Evidence-backed answer |
| --- | --- | --- |
| Prashant | How does a protected page differ from an RTDB permission? | The page checks the server session and controls navigation. RTDB security rules independently decide whether an identity can read or write each data path. |
| Prashant | What isolates reminders between accounts? | The service writes beneath the authenticated UID, and the rules enforce access to that UID path. The emulator suite tests owner CRUD and cross-user denial. |
| Nagaraj | How can a shortest route keep to corridors and move between floors? | Dijkstra follows predefined weighted graph edges. Floor changes require staircase connectors. Geometry tests sample paths inside walkable areas and outside blocked regions. |
| Nagaraj | How do users find labs without a published map image? | Lab search uses catalog metadata and route links. Licensed image availability is a separate presentation concern. Some room records lack a route-node link and the physical survey remains open. |
| Kavan | Where do Gemini credentials and context go? | The authenticated server route passes redacted user text and bounded campus context to the LangChain Gemini adapter. The key stays server-side. Known routes use deterministic graph output. |
| Kavan | How does weather behave when Open-Meteo is slow or unavailable? | A server handler normalizes data and caches recent responses. On failure it can serve stale data or return an error. The Phase 0 mock covered both paths. |

Present the questions as planned subject ownership. Claim implementation credit only when the evidence in the [contribution report](TEAM-CONTRIBUTIONS.md) supports it.
