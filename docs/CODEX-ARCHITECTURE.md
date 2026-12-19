# Campusmate architecture

## Runtime and tools

Declared ranges are in package.json. Lockfile and installed versions match in the inspected packages.

| Dependency | Declared | Locked and installed |
| --- | --- | --- |
| Next.js and eslint-config-next | ^15.3.2 | 15.5.29 |
| React and React DOM | ^19.1.0 | 19.3.1 |
| Firebase JS SDK | ^13.5.1 | 13.5.1 |
| LangChain core | ^1.5.6 | 1.5.6 |
| LangChain Google GenAI | ^2.3.11 | 2.3.11 |
| Google Generative AI SDK | Transitive | 0.24.1 |
| Tailwind and Tailwind PostCSS | ^4.1.6 | 4.3.5 |
| jose / Zod | ^6.0.10 / ^4.6.7 | 6.3.1 / 4.6.7 |
| Lucide React / pdf-lib | ^0.511.0 / ^1.17.1 | 0.511.0 / 1.17.1 |
| ESLint / Playwright | ^9.26.0 / ^1.52.0 | 9.39.5 / 1.65.2 |
| Firebase CLI / Rules Unit Testing | ^15.40.0 / ^6.0.0 | 15.40.0 / 6.0.0 |

No root engines declaration. LangChain needs Node 20+ and the rules test package needs Node 24.12+. Phase 0 used Node 24.20.0, npm 12.2.3 and JDK 21. Next and Firebase tooling have their own engine constraints. Mapping uses native HTML/SVG and image coordinate overlays. Node assertions and Playwright scripts form the test stack. src contains zero TypeScript files. Root Prisma seed and ignored nested TypeScript are legacy.

## Data flows

~~~mermaid
flowchart LR
  B[Browser] --> A[Next.js page and client view]
  A --> C[AuthContext and AppShell]
  C --> F[Firebase Auth JS SDK]
  C --> S[Session API and HttpOnly ID-token cookie]
  S --> V[Server Firebase token and membership verification]
  A --> P[Server page guard]
  P --> V
  C --> D[RTDB service]
  A --> D
  D --> R[Firebase RTDB and security rules]
  V --> R
  A --> W[Weather API handler and cache]
  W --> O[Open-Meteo forecast]
  A --> Q[Assistant API handler]
  Q --> V
  Q --> L[Rate limit and LangChain Gemini wrapper]
  L --> G[Gemini]
  H[Campus datasets and navigation graph] --> A
  H --> L
~~~

### Browser, server and membership

Root layout wraps every page with AuthProvider. useAuth provides user, profile, membership and auth operations. AuthContext listens to token changes, gets profile and membership, syncs the server cookie, maps SDK errors, and supports Firebase email/password, Google popup, remember-me, verification, reset, profile updates, password reauthentication and logout. Register validates institutional email and USN alignment. New Google users can remain guests until enrollment and verification. ProtectedRoute adds client gates for membership and role. requirePageUser redirects unauthenticated pages to login. /admin additionally checks role at server render. /faculty-portal applies its faculty/admin page UI gate.

firebase-server uses Firebase public signing keys, validates identity and derives role from signed claims and permitted membership reads. Local development switches to an Auth Emulator lookup and RTDB emulator only when configured. Session API sets a scoped HttpOnly SameSite cookie from a verified ID token and clears it on logout. The client SDK performs ordinary RTDB operations directly. Rules decide document access independently of the UI. The rules and server use claims and membership with differing precedence, so suspension and reassignment require explicit consistency tests.

### Database and listeners

| Path | Access model and application behavior |
| --- | --- |
| users/{uid}, memberships/{uid} | Self/admin read. Editable user profile is owner/admin. Privileged membership management is admin-controlled, with restricted member onboarding and verification transitions. |
| reminders/{uid}/{id} | Owner reads and enrolled owner writes. List and calendar subscribe, create, edit, complete and remove. |
| resources/{id}, userResources/{uid}/{id} | Enrolled users can read the resource collection. Owner/staff permissions and validation govern edits, moderation and downloads. Bookmark data is user-owned. |
| announcements/{id}, announcementReads/{uid}/{id} | Enrolled collection read. Faculty/admin publication and management. Read markers are private to the user. |
| lostFound/{id}, lostFoundClaims/{item}/{claim}, lostFoundClaimants/{item}/{uid} | Shared item feed with reporter/admin and workflow write checks. Claims and per-claimant state use narrower reporter/admin/claimant visibility. |
| assistance/{id}, messages/{conversation}/{id} | Enrolled users read request feed. Requester, helper or staff act within allowed states. Message threads enforce participant/admin visibility. |
| campus | Enrolled read, admin write. Buildings, floors, rooms, lab index, departments, graph, conflict records and real import metadata/rollback. |
| faculty/{id}, facultyAvailability/{id} | Enrolled read. Admin manages directory/linking. Linked faculty or admin updates availability. |
| corrections/{id}, moderation/{id} | Reporter access at record scope. Staff handle corrections. Admin handles moderation reports. |
| notifications/{uid}/{id} | Owner reads and marks read. Rules permit authorized event creation, including defined workflow participants and staff. |
| auditLogs/{id} | Admin reads. Append-only for qualifying staff with actor identity validation. |

Top-level default is deny. RTDB service uses get for catalog/bootstrap/search, onValue for feeds and personal collections, update for scoped changes and multipath imports, push for new IDs, remove for deletion, and runTransaction for contested workflows/counters. Token-bearing authenticated REST membership lookup and Google public signing keys are infrastructure requests. Demo data has deterministic IDs and isDemo/data-origin conventions within shared paths. It is a controlled fixture mechanism inside the selected project. The emulator supplies the isolated project boundary.

### Assistant and external REST

AssistantClient sends the question and up to six recent state-held messages to /api/assistant. The route verifies the Firebase user and eligible membership, validates count, sizes and roles with Zod, enforces 8 requests/minute and 40/day per UID in process memory and calls gemini-assistant. The wrapper uses LangChain ChatGoogleGenerativeAI and SystemMessage/HumanMessage/AIMessage. GEMINI_API_KEY stays on the server. GEMINI_MODEL overrides gemini-3.5-flash-lite. Static context omits real identity fields and includes campus module metadata. Text redaction runs on the question and provided history. Deterministic Dijkstra directions are injected for recognized route questions. The prompt sets scope, instruction precedence and fallback expectations. Output parsing allowlists source links, handles malformed model JSON with plain-text fallback and reports sanitized quota, configuration, timeout and upstream errors. There is a 20-second timeout and zero automatic retries. The assistant has no database-write tools, durable conversation history or retrieval/vector service. Best-effort redaction and prompt constraints need monitored privacy and grounding validation.

The only assignment-style public data API is GET https://api.open-meteo.com/v1/forecast through /api/weather, with fixed configured campus coordinates/timezone and 5 days requested. It requests current temperature, apparent temperature, humidity, precipitation, day/night, code and wind, hourly temperature/rain probability/code and daily min/max/rain/code. Handler normalizes WMO codes, rounds values, creates six hourly and five daily slots, student tips and attribution. Fetch has an 8-second timeout, process-local 10-minute cache, a 30-second forced-refresh cooldown, CDN cache hints, stale-data fallback and 502 when empty. Card exposes loading, current weather, forecasts, refresh, stale and error views. Its request is real; browser test fixtures may intercept it. InPulse is an HTTPS portal link only. External resource and optional photo URLs are browser content references, not application REST integrations.

### Environment contract

- Firebase browser config uses NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_DATABASE_URL, NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID and NEXT_PUBLIC_FIREBASE_APP_ID. Server also reads project ID and DB URL.
- GEMINI_API_KEY and GEMINI_MODEL are server-side. NEXT_PUBLIC_INPULSE_PORTAL_URL and NEXT_PUBLIC_CAMPUS_LAT/LON/TIMEZONE are optional. Example app/institution labels have no runtime references in src.
- NEXT_PUBLIC_USE_FIREBASE_EMULATOR, FIREBASE_AUTH_EMULATOR_HOST and FIREBASE_DATABASE_EMULATOR_HOST are local controls. Production mode ignores emulator hooks. FORCE_SECURE_COOKIE and NEXT_DIST_DIR alter local/server deployment behavior.
- firebase.json maps rules and local ports 9099 Auth, 9000 RTDB, 4000 UI. No Firebase Hosting config. Operator scripts use separate operator/CLI/credential settings and require deliberate live authorization.
