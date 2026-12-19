# Campusmate project audit

## Workspace and directory tree

Git root and active app are C:/Users/Prash/Desktop/Campusmate. Root Git has one baseline commit and 15 tracked edits from before this audit. Generation and private material are outside the active source tree. The nested campusmate/ repo includes its own Next.js, Prisma, PostgreSQL Docker config, test/demo outputs and nested agent guidance. Its preview-output folders are historical snapshots. Its Git status is independent. No unrelated project was used.

~~~text
Campusmate/
  AGENTS.md, README.md, PRODUCT-ASSUMPTIONS.md, DESIGN-SYSTEM.md
  src/
    app/                            Next.js App Router
      page.jsx, layout.jsx, globals.css, icon.svg
      login/, register/, impact/     public site and sign-in modules
      dashboard/, academics/, resources/, announcements/, reminders/
      navigation/, faculty/, faculty-portal/, lost-found/, hostel-assistance/
      assistant/, notifications/, profile/, admin/
      api/
        auth/session/, auth/me/, auth/logout/
        assistant/, weather/, health/
    components/                    shared shell, guard, branding, weather, correction
    context/                       AuthContext and useAuth
    lib/                           app services, validation, datasets and graph
  public/
    sample-resources/              six versioned demo PDFs
    campus/                        locally held maps and facility imagery
  scripts/                         operator tools for import, seed and role assignment
  tests/                           four pure suites, rules suite, five browser scripts
  docs/                            phases, diagrams, plans, audit and demo evidence
  WIREFRAME/                       14 editable Excalidraw plans, 14 PNGs, combined PDF
  firebase.json, database.rules.json, .env.example
  package.json, package-lock.json, eslint.config.mjs
  next.config.mjs, postcss.config.mjs, jsconfig.json
  prisma/                          untracked root legacy fragments
  campusmate/                      ignored independent legacy checkout
  source-assets/, presentation-assets/, storage/    ignored private inputs
  .dist/, .next/, .next-e2e/, node_modules/, .git/   generated/internal
~~~

## Route and component census

18 page routes and six API routes give **24 hand-authored application routes**. Next reports framework routes separately and serves bundled public files outside this tally. Source has **19 standalone client/shared component files**, 14 route clients and five shared components, or **39 component-bearing JSX files** when counting route pages, root layout and AuthProvider. Two internal named components, LoginFormContent and WeatherIcon, bring the named component definition tally to **41** under this convention.

| Page route | Implementation and dependencies |
| --- | --- |
| / | Landing page, BrandLogo, public feature links and local hero asset. |
| /impact | Community-impact page, static text, icons and BrandLogo. |
| /login | Login page and LoginFormContent, AuthContext, category tabs, password reset and navigation. |
| /register | Registration form, AuthContext and validation of institution/employment boundaries through enrollment data. |
| /dashboard | DashboardClient, AppShell, reminder/announcement feeds and CampusWeatherCard. |
| /academics | AcademicsClient links resources, campus modules and a validated external InPulse URL. |
| /resources | ResourcesClient, RTDB resources/bookmarks, PDF/URL preview, counters, correction/moderation. |
| /announcements | AnnouncementsClient, RTDB live feed and private read markers, staff create/edit and correction. |
| /reminders | RemindersClient, authenticated owned reminders, forms and calendar/list. |
| /lost-found | LostFoundClient, RTDB posting, claiming, recovery and participant messages. |
| /hostel-assistance | HostelAssistanceClient, validated request forms, transaction-based acceptance and private chat. |
| /navigation | NavigationClient, route query parameters, catalog, floor geometry, Dijkstra and map assets. |
| /faculty | FacultyClient, directory filters, live availability, CorrectionModal and linked status controls. |
| /faculty-portal | FacultyPortalClient, staff availability editor, summaries, workflow links and alerts. |
| /assistant | AssistantClient, Firebase identity, assistant endpoint and local chat/theme state. |
| /notifications | NotificationsClient, per-user real-time inbox, filters and read mutations. |
| /profile | ProfileClient, AuthContext enrollment/profile edit, verification and password reauthentication. |
| /admin | AdminClient, server role check, management panels, review, demo and catalog import/rollback. |

Protected page files wrap their paired client view via requirePageUser. AppShell handles shared sidebar/mobile navigation, search and notification/account surfaces. ProtectedRoute adds client auth, membership, email verification and optional role decisions. BrandLogo is linked branding. CampusWeatherCard renders sanitized forecasts and feedback. CorrectionModal submits issue reports against room/faculty/resource/announcement entities.

| API route | Methods and major dependencies |
| --- | --- |
| /api/health | GET, Firebase client configuration check, diagnostic response. |
| /api/auth/session | GET/POST/DELETE, verifies Firebase ID token and reads/sets/deletes HttpOnly token cookie. |
| /api/auth/me | GET, verified Firebase user from bearer or cookie. |
| /api/auth/logout | POST, session cookie clear. |
| /api/weather | GET, Open-Meteo, timeout/cache and weather helpers. |
| /api/assistant | GET/POST, auth gate, validation, limiter, LangChain and Gemini. |

| Shared source | Responsibility |
| --- | --- |
| AuthContext.jsx | Firebase auth subscription, profile/membership bootstrap and session synchronization, account actions and useAuth hook. |
| firebase.js, firebase-server.js, auth.js, require-page-user.js | Firebase app/Auth/RTDB setup, development-only emulator switching, server identity/session support and protected page redirect. |
| rtdb-service.js | Single service layer for RTDB subscriptions, CRUD, search, reports, demo, imports, rollback and admin actions. |
| validators.js | Institutional email and USN matching, branch data and hostel item/collection controls. |
| real-campus-data.js | Versioned extracted campus records and data conflicts. Builds indoor graph dataset from native geometry. |
| campus-nav-data.js | Six floor geometries, corridor/room coordinates, verified-data edges, stair landings and outdoor plan. |
| synthetic-campus-data.js | Separate fictional dataset inputs, sample seeded content and deterministic fixture IDs. |
| navigation-graph.js | Graph validation, weighted shortest paths, waypoint geometry, transitions and honest fallback/assistant formatting. |
| weather.js | WMO mapping, weather tips and HTTPS InPulse link validation. |
| assistant-context.js, gemini-assistant.js, assistant-rate-limit.js | Allowlist/redaction/context, LangChain invocation and output parsing, per-process usage tracking. |
| set-firebase-role.mjs | Operator provision/role script. firebase-admin is absent from the current installation and package manifest. |
| import-real-campus-cli.mjs, seed-demo-cli.mjs | Privileged CLI import and seeding using separately approved operator access. Read only during Phase 0. |
| next.config.mjs, jsconfig.json, eslint.config.mjs, postcss.config.mjs | Build-output selection, tracing exclusions, @ aliases, ESLint core-web-vitals and Tailwind PostCSS. |

## Campus data and physical coverage

- 17 buildings, six floors in the Main Building (ground through fifth), 98 room records and 11 departments. Room categories are 40 laboratory, nine classroom, 21 facility, 13 administrative office, eight department, three staff room, two library and two study space. The 40 lab index entries refer to rooms already counted.
- Faculty directory contains 156 records with 123 teaching, four leadership and 29 supporting. Six room-label conflicts are represented with explicit unresolved provenance. Real data lacks some official contact, cabin and consultation details. Missing/partial board coverage includes ME, CE, Robotics and AIML. Availability is live/linked or explicitly demo.
- Indoor graph is 152 nodes (one entrance, 57 corridor, 74 room junctions and 20 stair landings), 360 directed edges (328 same floor and 32 floor-transition edges). The transitions represent 16 bidirectional floor connections along four staircase stacks. Outdoor plan is separate, with 18 nodes and 18 source edges.
- Indoor routing uses weighted Dijkstra and crossing instructions, with sampled waypoints constrained by walkable corridor geometry and blocked voids. Outdoors use master-plan walkway references. Catalog query matches room code/name and lab filters, preserves leading zero IDs, supports map selections and reports unverified/unreachable destinations. Route overlays use original image coordinates and CSS transforms.
- Local tests cover 9,772 interior/same-floor graph samples, entry connectivity to representative rooms on all six floors, ground corridor regression and staircase-only floor changes. A direct run against all graph records reached 152 of 152 nodes and all 83 room records with route-node references from the indoor entrance, and 18 of 18 outdoor nodes from the gate. Fifteen room records lack route-node references. Coordinate-space weights are estimates. Onsite staff must confirm signage, accessible alternatives, distances, conflicts and Workshop/Mech-Civil/Annex indoor connections.
- Source PDF/photographs, floor plans, master-plan/hero images, official names/photo sets and any screenshots require institutional publication review. A filesystem count found 35 files under the local public/campus. The six synthetic PDFs are the only files tracked under public. The current worktree loses schematic degradation if the ignored images are absent.

## Interface, wireframes and accessibility

Global CSS uses navy #0f274a, dark navy #091a34, teal #0d9488, light background #f4f6fa, white cards and slate text/borders. Tailwind classes supply typography scales, neutral defaults, rounded cards, graded spacing and breakpoints. No custom font loader was found in root layout. The design docs name intended visual conventions. Current theme switching is scoped to AssistantClient and persisted in local storage. Shared UI is light. Mobile menu, stack layouts and adaptive grids exist, with sidebar and multi-column layout at larger breakpoints. Loading, error and empty treatments vary by module. Weather has explicit stale/error and assistant has retry; dialogs cover forms, resources and moderation.

The 14 wireframe topics align with the core app slices (landing, registration, three-category sign-in, dashboard, resources, notices/reminders, lost-and-found, navigation, lab finder, faculty, assistance, assistant, faculty portal and admin). Current labs and reminders share the navigation and independent reminder routes respectively. Dashboard adds live weather and shared inbox. Profile and notifications have dedicated routes beyond the wireframe set. Current interactive maps and staff/admin tools are denser than initial sketches. Treat wireframes as retrospective evidence with no verified pre-implementation timestamp.

Forms include visible labels and several icon buttons have accessible names. Headless Chrome rendered four public pages at 320, 768 and 1440px. Only the 320px impact page overflowed, by 66px. Playwright’s default bundled browser was absent. Manual evaluation is still needed for focus capture/return, modal Escape, keyboard/narrated SVG navigation, list alternatives, contrast, live updates and protected page layouts across widths.

## Contradictions and corrections

- Historical claims of zero initial commits/remote status are stale. Root has a baseline and matching remote-tracking ref. Current hosted state has not been confirmed.
- Older docs still name .ts services/scripts, typecheck and prior legacy stack. The active implementation is JS/JSX, package has no typecheck script and root Prisma remnants are untracked.
- Earlier dataset summaries can aggregate leadership with teaching (127). Directory reconciliation distinguishes 123 teaching, four leadership and 29 support. Room categories and graph counts in this audit come from current exports. Phase 10C reports 28 compiled routes. The current isolated build table has 26 entries including framework not-found and the metadata icon, with 24 application page/API routes.
- Local photos and plans pass asset checks in this workspace. The existing navigation diff removes missing-image fallback. Local files and old screenshots therefore cannot establish clean-deploy functionality.
- External free-tier terms, model quota, published rules and authorized domains require current validation before a release. Historical completion percentages and screenshots do not establish release readiness.
