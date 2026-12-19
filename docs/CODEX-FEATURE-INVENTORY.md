# Campusmate Phase 0 feature inventory

This ledger counts 99 independently described user capabilities and explicit product gaps. A verified row records the specific software property exercised in Phase 0. Browser behavior, live service availability, source data permission and physical accuracy retain their own gates. Module-level fields apply to every row unless the row narrows scope.

| Code | Classification | Count | Share |
| --- | --- | ---: | ---: |
| F | Fully verified | 27 | 27.3% |
| I | Implemented but not runtime verified | 47 | 47.5% |
| P | Partially implemented | 7 | 7.1% |
| E | External integration pending | 3 | 3.0% |
| M | Manual verification required | 8 | 8.1% |
| X | Missing | 4 | 4.0% |
| B | Broken | 3 | 3.0% |

Local fully verified share is 27.3%. Code is present for 95 of 99 (96.0%), including partial, blocked and manual cases. Fully verified or implemented with runtime verification pending accounts for 74 of 99 (74.7%). These percentages describe the feature ledger.

Phase 10B reported 156 leaves. Phase 10C reported 157 leaves, with 144 verified, three integrations and 10 partial. Its leaves count UI affordances, variants, checks and external boundaries separately. This ledger groups variants such as category login, profile/password actions, graph checks, notification actions and admin subworkflows by user outcome. It also explicitly records absent app-wide settings/theme, push/email notification delivery, durable chat history and step-free routing, and identifies the clean-checkout map/image fallback and CLI dependency gaps. The difference in count and verification reflects counting granularity, present-day worktree changes, and fresh evidence requirements. See the [historical ledger](FINAL-FEATURE-INVENTORY.md) and [current execution log](CODEX-TEST-REPORT.md).

## Public and shell

Routes: /; /impact; protected shell. Source: pages, AppShell, BrandLogo, ProtectedRoute. Role: Public / signed in. Data/API: none for public, RTDB for shell. Existing coverage: document routes. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-001 | Landing and module entry points | I | Source UI. Confirm mobile layout and ignored hero asset. |
| CM-002 | Community impact and SDG summary | P | Browser rendered the page at three widths. At 320px it overflowed horizontally by 66px. |
| CM-003 | Responsive sidebar, mobile navigation and account menu | M | AppShell implements breakpoints. Check keyboard and mobile interaction. |
| CM-004 | Global campus search | I | RTDB service aggregates scoped results. Check indexing/latency with a fixture. |
| CM-005 | Role-aware shell and dashboard links | I | AuthContext and AppShell. Review stale session after role change. |
| CM-006 | Keyboard and screen-reader coverage | P | Labels and buttons exist. Dialog focus, announcements and map alternatives need checks. |
| CM-007 | App-wide theme or preferences screen | X | No global theme or /settings. Assistant has its own theme and profile has account settings. |

## Authentication

Routes: /register; /login; /profile; /api/auth/*. Source: AuthContext, validators, firebase, firebase-server, auth, ProtectedRoute. Role: Visitor, guest, student, staff. Data/API: users, memberships; Firebase Auth and session APIs. Existing coverage: e2e-emulator, e2e-phase10c and rules. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-008 | Institutional email, USN and branch validation | I | Registration validators and AuthContext. Run full browser form matrix. |
| CM-009 | Email/password account creation | I | Firebase SDK and membership bootstrap. Browser replay pending. |
| CM-010 | Three-category email login | I | Student, faculty/staff and admin selection with role checks. Browser replay pending. |
| CM-011 | Remember-me persistence | I | Firebase browser-local/session persistence. Test tab close and refresh. |
| CM-012 | Google popup sign-in | M | SDK popup exists for student and faculty. Check authorized domain and live popup. |
| CM-013 | Google enrollment completion | M | Profile supports institutional enrollment state. Verify role after live sign-in. |
| CM-014 | Verification send/resend and refresh | M | SDK and profile/protected route implementation. Validate inbox and state refresh. |
| CM-015 | Password reset email | M | Forgot-password flow uses Firebase. Confirm delivery and link completion. |
| CM-016 | Profile and editable bio | I | ProfileClient persists through AuthContext. E2E replay pending. |
| CM-017 | Password change with reauthentication | I | ProfileClient and Firebase credential reauth. Replay both happy/error paths. |
| CM-018 | Server session, session status and logout | I | Auth routes verify, set and clear cookie. Browser lifecycle pending. |
| CM-019 | Protected page, enrollment and role gating | P | Page and client guards exist. Reconcile claims, membership changes and suspension. |
| CM-020 | Signed-in own profile/membership RTDB access | F | RTDB rules suite verifies ownership and administrative boundaries. |
| CM-021 | Authorized cross-account isolation in deployed Firebase | M | Rules suite provides equivalent emulator case. Approved live two-account check pending. |

## Dashboard, weather and academics

Routes: /dashboard; /academics; /api/weather. Source: DashboardClient, AcademicsClient, CampusWeatherCard, weather.js, weather route. Role: Enrolled; weather API public. Data/API: announcements, reminders; Open-Meteo, InPulse link. Existing coverage: e2e-emulator mocked coverage. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-022 | Student dashboard summaries and shortcuts | I | DashboardClient aggregates feeds. Replay signed-in dashboard. |
| CM-023 | Faculty and admin dashboard entry points | I | Role links and separate portal/admin routes. Replay role matrix. |
| CM-024 | Weather current card and student tips | I | Live request path and WMO/tips logic implemented. User-interface replay pending. |
| CM-025 | Six-hour and five-day forecast normalization | F | Direct handler smoke verified normalized six-hour and five-day results with synthetic upstream data. |
| CM-026 | Weather loading, refresh, retry and stale fallback | I | Direct handler smoke verified backend cache/fallback. Loading and retry interaction in the card still require a browser test. |
| CM-027 | Open-Meteo live response on app endpoint | E | Current workspace source supports upstream. Run approved direct smoke through app when reachable. |
| CM-028 | Academics navigation and external InPulse link | I | Academics hub and validated HTTPS link. No InPulse data exchange. Check portal destination. |

## Resources and announcements

Routes: /resources; /announcements. Source: ResourcesClient, AnnouncementsClient, CorrectionModal, rtdb-service. Role: Enrolled; owner/faculty/admin as allowed. Data/API: resources, userResources, announcements, announcementReads, corrections, moderation; external link/iframe. Existing coverage: rules, e2e-emulator, demo isolation. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-029 | Resource browse, category and search filters | I | Client view over a real-time feed. Confirm filters and no-results UI. |
| CM-030 | Resource create/edit/delete and moderation checks | F | RTDB rules verify URL policies, staff approval and owner deletion. Browser replay pending. |
| CM-031 | Bundled demo PDF assets | F | All six assets verified on disk by isolation suite. |
| CM-032 | PDF/link preview and downloads | I | Iframe and downloadable local files. Verify mobile and remote embed policy. |
| CM-033 | Private resource bookmarks | I | Owner mapping and reactive UI. Replay persistence with two fixtures. |
| CM-034 | Download counter | F | RTDB regression checks counter constraints. Verify normal UI transaction. |
| CM-035 | Resource moderation report | I | UI and RTDB service. Verify reporter/admin lifecycle. |
| CM-036 | Binary PDF/image upload | E | Link and bundled PDF workflow exists. Storage uploads depend on approved scope and billing. |
| CM-037 | Announcement read/feed filters and details | I | Client feeds, labels and selected detail. Replay filters. |
| CM-038 | Staff announcement publication | F | Rules allow staff and reject student publication in emulator. |
| CM-039 | Announcement editing/deletion and read marker UI | I | RTDB update/delete and owned read-marker paths. Browser replay pending. |
| CM-040 | Announcement correction submission | I | Shared CorrectionModal writes a report. Check feedback and staff work queue. |

## Personal utilities

Routes: /reminders; /lost-found; /hostel-assistance; /notifications. Source: RemindersClient, LostFoundClient, HostelAssistanceClient, NotificationsClient, rtdb-service. Role: Enrolled with owner/participant/staff permissions. Data/API: reminders, lostFound*, assistance, messages, notifications. Existing coverage: rules, e2e-emulator, e2e-phase10c. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-041 | Personal reminder CRUD and cross-user denial | F | Rules suite verifies all CRUD and two fixture identities. |
| CM-042 | Reminder completion, filtering and calendar | I | Client forms, controls and calendar. Check date/time boundaries. |
| CM-043 | Lost or found posting and search | I | Post form and live shared feed. Check mobile flow and photo URLs. |
| CM-044 | Claim validation and claimant visibility | F | RTDB checks claims, transitions and private visibility. |
| CM-045 | Private lost-and-found messaging | F | Emulator asserts participant rules. Replay browser send and read. |
| CM-046 | Recovery, closure and deletion | I | UI and service action. Test race and blocked transitions. |
| CM-047 | Hostel/day scholar request and allowed-item validation | I | Request form, categories, urgency, collection points and item validation. |
| CM-048 | Assistance acceptance contention | F | RTDB tests prevent double acceptance. Replay concurrent UI behavior. |
| CM-049 | Assistance workflow, expense and receipts notes | I | RTDB service has state and actor transitions. Check actor-state parity. |
| CM-050 | Private assistance conversation | F | Emulator covers isolation. Replay affordances on mobile. |
| CM-051 | Notifications panel and inbox filters | I | AppShell and NotificationsClient subscribe. Replay new/read/category views. |
| CM-052 | Mark one or all notifications read | I | Owner writes and UI actions. Browser replay pending. |
| CM-053 | Push/email notification delivery | X | Notifications stay within RTDB and the app. Scope additional delivery separately. |
| CM-054 | Real-time subscription lifecycle | I | Feeds use onValue with cleanup. Test reconnect and multi-tab effects. |

## Navigation

Routes: /navigation. Source: NavigationClient, real-campus-data, campus-nav-data, navigation-graph, rtdb-service. Role: Enrolled; admin can verify data. Data/API: campus plus local dataset and images. Existing coverage: test:nav, test:campus, e2e-real-campus. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-055 | Campus building and destination catalog | F | Dataset tests and direct count verify 17 buildings. |
| CM-056 | Campus master-plan presentation on clean checkout | B | Private map image excluded. Worktree removed missing-image fallback. |
| CM-057 | Outdoor graph integrity | F | Local graph test verifies endpoints and edge references. |
| CM-058 | Outdoor point-to-point UI | I | Route selectors and overlay exist. Verify viewport and walkability. |
| CM-059 | Six-floor image interaction on clean checkout | B | Local assets exist, Git omits them and fallback is removed in current worktree. |
| CM-060 | Room finder and leading-zero preservation | F | Dataset checks unique room identifiers and leading zero labels. |
| CM-061 | Classroom search/filter | I | Classroom records within room finder. No separate classroom route. |
| CM-062 | Laboratory directory and filters | I | 40 labs and lab-specific filters. Add clean-checkout browser coverage. |
| CM-063 | Corridor and room-boundary checks | F | 9,772 sample points, 152 nodes and 360 directed edges verified. |
| CM-064 | Multi-floor path and stair steps | F | Local six-floor connectivity and valid transitions pass. |
| CM-065 | Unverified or invalid destination fallback | F | Graph test checks unknown/unroutable nodes and honest copy. |
| CM-066 | Same-floor and shortest path instructions | F | Graph and campus tests validate sample routes. |
| CM-067 | Fullscreen, zoom, pan and selectable markers | M | Interactive controls exist. Check mobile gestures and keyboard operation. |
| CM-068 | Deep links, conflicts and correction reporting | I | Navigation query params and CorrectionModal. Replay report and search. |
| CM-069 | Onsite path accuracy and distance survey | M | Software connectivity evidence exists. Six conflicts and approximate distance require onsite checks. |
| CM-070 | Workshop, Mechanical/Civil and Annex indoor routing | P | Outdoor destinations/insets exist. Independent indoor surveys and graphs are pending. |
| CM-071 | Accessible/step-free path selection | X | No verified step-free graph or accessible routing option identified. |

## Faculty and admin

Routes: /faculty; /faculty-portal; /admin. Source: FacultyClient, FacultyPortalClient, AdminClient, rtdb-service. Role: Enrolled directory; faculty/admin restricted actions. Data/API: faculty, facultyAvailability, memberships, users, campus, corrections, moderation, auditLogs. Existing coverage: rules, campus, demo isolation, e2e-phase10c. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-072 | Faculty and support directory counts | F | Dataset census confirms 123 teaching + 4 leadership + 29 support. |
| CM-073 | Faculty search and role/department/designation filters | I | FacultyClient filters; prove result counts and missing-data labels in UI. |
| CM-074 | Faculty private/physical data completeness | P | Missing official contact/cabin/hours fields and some boards. Verify with institution. |
| CM-075 | Linked faculty owns availability writes | F | RTDB rules tested for linked faculty/admin and unrelated identity. |
| CM-076 | Real-time faculty hours and availability UI | I | Directory listeners and status fields. Replay linked account updates. |
| CM-077 | Faculty portal role-restricted workspace | I | Portal shows faculty functions, resources, announcements and inbox links. |
| CM-078 | Admin user enrollment and membership changes | F | Rules tests cover approval, staff assignment and suspension regression. |
| CM-079 | Admin directory management and account linking | I | AdminClient and multipath RTDB service. Replay link, unlink and undo. |
| CM-080 | Admin room verification and conflict resolution | I | Campus catalog and correction fields. Verify policy and preserve source provenance. |
| CM-081 | Admin moderation and correction work queues | I | Live listeners and resolution actions. Verify reporter/staff/admin flow. |
| CM-082 | Admin announcement/resource management | I | Admin view composes service actions and content deletion/moderation. |
| CM-083 | Audit log scope and append-only rules | F | Emulator tests append and mutation rejection. Operator retention pending. |
| CM-084 | Real campus import/preview/rollback | I | Service stages catalog/faculty and conflict metadata. Use isolated synthetic regression. |
| CM-085 | Demo preview, seed, remove and restore UI | I | Admin actions and CLI exist. Full admin operation replay pending. |
| CM-086 | Demo fixture identity isolation and labels | F | 6/6 checks cover labels, no collision, PDF assets and simulated removal. |
| CM-087 | Trusted CLI role provisioning in clean install | B | Script imports unavailable firebase-admin package. Document an approved operator setup. |
| CM-088 | Synthetic account and demo environment separation | P | Fixture IDs are isolated, shared RTDB paths still require separate environment and approval. |

## AI assistant

Routes: /assistant; /api/assistant. Source: AssistantClient, Gemini wrapper, assistant-context, assistant-rate-limit, navigation-graph. Role: Verified student, staff/admin. Data/API: Server-side Auth and campus context; Gemini. Existing coverage: test:assistant, mocked e2e-emulator, historical live report. Rows inherit these fields where applicable.

| ID | Behavior | Status | Evidence, limitation and next check |
| --- | --- | --- | --- |
| CM-089 | Authenticated AI status and membership gate | I | API GET and role-gated POST present. Add full route tests and verify role precedence. |
| CM-090 | Gemini invocation via LangChain | E | ChatGoogleGenerativeAI is called in real server code. Live model/quota smoke pending. |
| CM-091 | Campus context, prompt and deterministic grounding | F | Helper tests verify grounded context/prompt. Live response factuality still needs review. |
| CM-092 | PII filtering and allowlisted source links | F | Regression checks redaction and link rules. Privacy remains best-effort. |
| CM-093 | Structured response and plain-text fallback | F | Parser suite checks valid, fenced and fallback formats. |
| CM-094 | Rate limits and quota/timeout errors | F | Helper suite verifies per-UID limits and error mapping. Persistence across instances is partial. |
| CM-095 | Shared limit across serverless instances | P | Limiter uses process memory. Cross-instance aggregation remains open. |
| CM-096 | Assistant suggestions, copy, clear and Retry | I | Client chat controls and user feedback. Replay desktop/mobile and pending state. |
| CM-097 | Multi-turn conversation in current page | I | State-held messages sent in a bounded window. Replay turn retention. |
| CM-098 | Durable conversation history | X | History stays in page state. Any later persistence needs a privacy design. |
| CM-099 | Assistant-only light/dark preference | I | Theme persists in browser storage. Verify contrast and preference behavior. |
