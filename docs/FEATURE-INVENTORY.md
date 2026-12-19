# Feature Inventory — Campusmate (Tech Sprint 2.0)

| # | Feature | Phase 6 Code Location(s) | Status | Notes |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Academic Resources** | `src/app/resources/ResourcesClient.tsx`, `src/lib/rtdb-service.ts`, `public/sample-resources/` | Migrated to Firebase RTDB | Full CRUD, search/filters, bookmarks, bundled PDF preview/download transaction, faculty approval/rejection, correction reporting & flagging. |
| 2 | **Announcements & Reminders** | `src/app/announcements/`, `src/app/reminders/` | Migrated to Firebase RTDB | Staff CRUD announcements with read tracking; strict `$uid` real-time CRUD reminders & monthly calendar. |
| 3 | **Lost & Found** | `src/app/lost-found/LostFoundClient.tsx` | Migrated to Firebase RTDB | LOST/FOUND/RESOLVED tabs, match suggestions, atomic `runTransaction` claims & recovery, private participant chat, phone masking, moderation reporting. |
| 4 | **Campus Navigation & Laboratory Finder** | `src/app/navigation/NavigationClient.tsx`, `src/lib/navigation-graph.ts` | Migrated to Firebase RTDB | Synthetic campus & floor SVG schematics, dedicated Laboratory Finder tab, Dijkstra shortest-path routing, room correction reporting. |
| 5 | **Faculty Directory & Availability** | `src/app/faculty/FacultyClient.tsx` | Migrated to Firebase RTDB | Search/filters, Find Cabin links, authorized faculty live status updates with expiry, correction reporting. |
| 6 | **Hostel–Day Scholar Assistance** | `src/app/hostel-assistance/HostelAssistanceClient.tsx` | Migrated to Firebase RTDB | Atomic `runTransaction` accept, safety keyword check, agreed expenses & receipt notes, public collection points, private chat, issue reporting. |
| 7 | **Mobile-Friendly Interface** | `src/components/AppShell.tsx`, Tailwind responsive views | Preserved & Updated | Responsive sidebar/drawer navigation and mobile-first layouts across all migrated modules. |
| 8 | **Correction Reporting** | `src/components/CorrectionModal.tsx`, `/corrections`, `/admin` | Completed & Migrated | Users can report inaccurate rooms, campus locations, faculty details, resources, and announcements; staff review/resolve in `/admin`. |
| 9 | **Content Moderation** | `src/app/admin/AdminClient.tsx`, `/moderation`, `/resources` | Completed & Migrated | Resource approval/rejection, Lost & Found & Assistance moderation reports, announcement/resource deletion, append-only audit logs. |
| 10 | **Student Dashboard** | `src/app/dashboard/DashboardClient.tsx` | Migrated to Firebase RTDB | Real-time RTDB feeds, live activity counts, loading/empty/error states. |
| 11 | **Profile & Settings** | `src/app/profile/ProfileClient.tsx`, `src/context/AuthContext.tsx` | Migrated to Firebase RTDB | Persistent `/users/{uid}` profile preferences separate from protected `/memberships/{uid}`. |
| 12 | **Administration** | `src/app/admin/AdminClient.tsx`, `scripts/set-firebase-role.mjs` | Migrated to Firebase RTDB | User membership approvals, corrections, moderation, campus/faculty verification, audit logs, idempotent synthetic demo seeder. |
| 13 | **My Academics — InPulse Redirect** | *Not yet implemented* | Planned (Phase 7) | Safe external link to `https://app.inpulse.education/signin`. |
| 14 | **Campus Weather (Open-Meteo)** | *Not yet implemented* | Planned (Phase 7) | Free keyless Open-Meteo REST API integration. |
| 15 | **AI Campus Assistant (Gemini + LangChain)** | *Not yet implemented* | Planned (Phase 7) | Server-side LangChain + Google Gemini assistant grounded in Campusmate data. |
