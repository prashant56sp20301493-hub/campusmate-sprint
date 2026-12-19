# Final Presentation & Live Demonstration Guide — Campusmate Sprint 2.0

**Target Duration:** 6–8 minutes (2-student presentation + live demo)

---

## Slide-by-Slide Outline (12 Concise Slides)

1. **Title Slide:** Campusmate — *One Campus. One Platform. A Connected Community.* (Sahyadri College of Engineering and Management, Tech Sprint 2.0, Team Names & USNs).
2. **Problem Statement & Inspiration:** Scattered notices, confusing multi-floor corridors/labs, uncoordinated Lost & Found, hostel–day scholar errands, and fragmented campus portals.
3. **Target Users & Product Assumptions:** Hostelers, day scholars, freshers/visitors, faculty & admins *(summarize your team-written `PRODUCT-ASSUMPTIONS.md`!)*.
4. **Retrospective Wireframes:** Show 2–3 highlights from `WIREFRAME/Campusmate-Wireframes-Combined.pdf` (Login, Dashboard, 6-Floor Navigation, Admin).
5. **Design System:** Navy `#0f274a`, Teal `#0d9488`, `#f4f6fa` canvas, responsive `320px–1440px` cards, accessible badges (`DESIGN-SYSTEM.md`).
6. **Architecture & Pure JavaScript Stack:** Next.js App Router (`28` routes, pure JS/JSX approved by faculty), React Context (`AuthContext`), reusable components, Firebase Auth + RTDB (Spark Free), Open-Meteo, Gemini + LangChain.js.
7. **Firebase Authentication & Security Rules:** 3-category login (Student, Faculty & Staff, Admin), role-mismatch auto-signout, RS256 server verification, default-deny RTDB rules (`12/12` emulator pass, live `HTTP 401` locked).
8. **Real-Time Database CRUD & Campus Modules:** Reminders (full CRUD + Calendar), Academic Resources (6 sample PDFs), Announcements, Lost & Found (private chat), Hostel Assistance (`runTransaction` lock), `/notifications`, `/profile` (bio + reauth password change).
9. **6-Floor Corridor-Validated Navigation & Faculty Availability:** Exact natural aspect ratio SVGs, `152` nodes / `360` edges (`0` wall shortcuts), `40` labs, reconciled `156` real faculty (`123 + 4 + 29`), live `/faculty-portal`.
10. **External Integrations (Open-Meteo + InPulse + Gemini/LangChain.js):** Live campus weather REST API (`10m` cache + forecast), zero-credential InPulse redirect, read-only Gemini AI with PII redaction + deterministic route injection.
11. **GitHub Workflow & Individual Contributions:** Show real GitHub repo, Issues, 5-column Project Board, branches/PRs, and actual contributions of Student A & Student B.
12. **Conclusion, Limitations & Future Scope:** Spark free-plan boundaries, onsite verification checklist (6 conflicts, missing boards, Workshop paths), live deployment link, and Q&A.

---

## Live Demonstration Sequence (6 Minutes — Both Students Present)

### Student A (~3 Minutes)
1. **Landing & 3-Category Login (`/`, `/login`):** Quickly show Student / Faculty & Staff / Administrator tabs (note Admin hides Google Sign-In & self-registration). Demonstrate **Student login mismatch** on Admin tab (or log in cleanly as Student).
2. **Dashboard & Weather (`/dashboard`):** Point out live RTDB counters, unread notifications bell, **live Open-Meteo Weather card** (click Refresh), and **InPulse HTTPS redirect** (`/academics`).
3. **Personal Reminders Full CRUD (`/reminders`):** Create a reminder → switch to Calendar view → edit/mark complete → delete (show instant RTDB persistence!).
4. **Campus Navigation (`/navigation`):** Click **`CSE Lab 1 (031)`** (show blue corridor line walking south — zero wall shortcut!) → click **`ENV Lab (321)`** (show cross-floor `0F → 3F` route + floor switch chips!) → open **Laboratory Finder (`40`)**.

### Student B (~3 Minutes)
5. **AI Campus Assistant (`/assistant`):** Ask *"How do I reach the Physics Lab from the main entrance?"* — highlight grounded step-by-step corridor answer, source link, privacy notice, and copy/dark-mode toggle.
6. **Faculty Portal & Real-Time Availability (`/faculty-portal` → `/faculty`):** Change linked demo faculty status to **`In Laboratory`** → show it appear instantly in Student's `/faculty` view (highlighting real Sahyadri staff stay `"Status not updated"` with reconciled `123 + 4 + 29 = 156` counts!).
7. **Notifications & Profile (`/notifications`, `/profile`):** Show category filter + Mark read, and `/profile` bio + Change Password (reauthentication).
8. **Admin Console (`/admin`):** Open **Preview Sample Data** modal (showing exact Seed vs Live `isDemo` counts without touching real data), show the **6 open source conflicts**, and scroll to **Faculty Account Linking (Duplicate-Protected)**.
