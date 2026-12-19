# Real Sahyadri Campus Data Integration (`docs/REAL-CAMPUS-DATA.md`)

**Phase:** Tech Sprint 2.0 — Phase 10 (Live `campusmate-sprint-2` Imported & Verified)  
**Source Document:** `college map.pdf` (49 pages of campus photographs, floor plan boards, department boards, door plates, and master plan)  
**Firebase Project:** `campusmate-sprint-2` (Spark free tier; `billingEnabled: false`)  
**Implementation Module:** `src/lib/real-campus-data.ts` | **CLI Import Script:** `scripts/import-real-campus-cli.ts`

---

## 1. Extracted Dataset Summary

| Entity Type | Count | Notes |
|---|---:|---|
| Buildings & Campus Zones | **17** | Master Plan #1–#14 + Annex Block + Hostels (entrances only) + Athletic Track & Basketball Court |
| Main Building Floor Definitions | **6** | **4 verified plan photos** (`Ground`, `First`, `Second`, `Fifth`); **2 list-only floors** (`Third`, `Fourth` — NO fabricated maps!) |
| Rooms, Offices & Facilities | **98** | Unique `BUILDING_FLOOR_ROOM` IDs preserving leading zeros (`001`–`040`, `101`–`131`, `201`–`230`, `307`–`342`, `401`–`414`, `501`–`511`, `A001`–`F001`) |
| Laboratories & Centres of Excellence | **40** | CSE (6 + Intel + ADE), ECE (8), Physics, Chemistry, ISE (5), MBA E-Space, PLC, Digital Lab, CoEs (ML/AI, IoT, AR-VR, Cyber Security 406/401A, PCB Fab), EG (502), BEE (505/126), SCSI, Caliper, MechTech, SAE Aero, Workshop |
| Departments Tracked | **11** | Includes intake counts from PDF p.47 (total intake: **978**) |
| Indoor Navigation Graph | **48 nodes / 112 edges** | Verified Ground ↔ First ↔ Second staircases + standalone Fifth Floor loop. **NO fabricated 3rd/4th floor paths, lifts, fire exits, or laser-measured meters.** |
| Teaching & Leadership Faculty | **127** | Zero fabricated cabins, emails, consultation hours, or Firebase Auth privileges |
| Supporting Staff | **29** | Stored with `staffType: "SUPPORTING"` — strictly separated from teaching faculty |
| Unresolved Source Conflicts | **6** | Surfaced in `/admin` Conflict Review Queue, `/navigation`, and AI replies — never silently guessed |

---

## 2. Faculty & Supporting Staff by Department

| Department | Teaching / Leadership | Supporting Staff | Source PDF Pages | Coverage Status |
|---|---:|---:|---|---|
| **CSE** | 38 | 14 | p.15, 29, 42–43, 47 | Complete board transcribed |
| **ECE** | 24 | 9 | p.25–26, 29, 47 | Complete board transcribed |
| **ISE** | 17 | 6 | p.38–41, 47 | Complete board transcribed |
| **MBA** | 17 | 0 | p.22–23, 47 | Complete board transcribed |
| **MATH** | 8 | 0 | p.30, 47 | Complete board transcribed (with qualifications) |
| **ME** | 7 | 0 | p.29, 47 | **Incomplete** (HOD + 1st-year faculty only) |
| **CHEM** | 4 | 0 | p.34–35 | Complete board transcribed (with qualifications) |
| **ADMIN** | 4 | 0 | p.17, 47, 49 | Key Functionaries (Trustees excluded from daily directory) |
| **CE** | 4 | 0 | p.29 | **Incomplete** (1st-year faculty only; HOD not in PDF) |
| **PHY** | 3 | 0 | p.32–33, 36 | Complete board transcribed |
| **AIML** | 1 | 0 | p.46–47 | **Incomplete** (HOD + entrance photo only) |
| **Total** | **127** | **29** | — | — |

> **Important:** Directory records default to `Status not updated` (`UNKNOWN`), carry `linkedUid: null`, and NEVER create Firebase Authentication accounts or grant faculty/admin roles.

---

## 3. Source Photographs & Map Assets (Local Only — Git-Ignored)

All campus photographs and floor plans remain inside `public/campus/` and are **excluded from GitHub pushes** via `.gitignore` (`public/campus/facilities/`, `public/campus/floors/`, `public/campus/master-plan.jpg`, `public/campus/sahyadri-hero.jpg`).

- **Master Plan:** `/campus/master-plan.jpg` (`1800×877`, from p.6–13)
- **Floor Plans Included:**
  - Ground Floor: `/campus/floors/ground-floor.jpg` (`1400×1891`, p.1)
  - First Floor: `/campus/floors/first-floor.jpg` (`1400×1844`, p.2)
  - Second Floor: `/campus/floors/second-floor.jpg` (`1400×1866`, p.3–4 duplicates)
  - Fifth Floor: `/campus/floors/fifth-floor.jpg` (`1400×1983`, p.5)
- **Extracted Door & Facility Photographs (`public/campus/facilities/`):**
  - Existing cropped assets: `main-building.jpg`, `mech-civil-block.jpg`, `food-court.jpg`, `nethravathi-auditorium.jpg`, `workshop.jpg`, `mech-tech-garage.jpg`, `open-auditorium.jpg`, `parking-area.jpg`, `security.jpg`, `open-gym.jpg`, `student-lounge-1.jpg`, `student-lounge-2.jpg`, `scsi-center.jpg`, `seminar-hall.jpg`, `room-010-director-principal.jpg`, `room-011-vice-principal.jpg`, `room-012-health-centre.jpg`, `room-023-stationery.jpg`, `room-213-physics-lab.jpg`.
  - Newly extracted directly from `college map.pdf`: `room-131-ece-dept.jpg` (p.28), `room-215-chemistry-lab.jpg` (p.35), `room-227-ise-dept.jpg` (p.40), `room-401a-coe-cybersecurity.jpg` (p.43), `room-505-bee-lab.jpg` (p.44), `room-502-eng-graphics-lab.jpg` (p.45), `dept-cse-aiml-entrance.jpg` (p.46).

---

## 4. Unresolved Source Conflicts (Admin Review Queue)

| Conflict ID | Room | Competing Sources |
|---|---|---|
| `conf_room_502` | `502` | Wall plan p.5: `Dreamers R&D` \| Institute board p.17: `RDL Technologies` \| Door photo p.45: `Engineering Graphics Lab` |
| `conf_room_505` | `505` / `126` | Wall plan p.5: `DTP Lab` (obscured) \| Institute board p.17: `DreamTech Innovation Pvt Ltd` \| Door photo p.44: `Basic Electrical Engineering Lab (ECE)` \| ECE board p.27: `BEE Lab at 126` |
| `conf_cyber_401a_406` | `401A` / `406` | CSE/ISE/Institute boards (p.16, 17, 37): `COE - Cyber Security` at `406` \| Plaque photo (p.42–43): `Digital Forensics Intelligence & Cyber Security` beside door `401A` |
| `conf_iot_403_b301` | `403` / `B301` | Institute board p.17: `403` (4th Floor) \| ECE board p.27: sticker reading `B301` pasted over room number |
| `conf_room_214` | `214` | Second Floor wall plan p.3–4: `Faculty Dept` \| Institute/MBA/ISE boards (p.17, 24, 37): `Seminar Hall` |
| `conf_floorplan_drift` | Multiple | Older framed CAD wall plans (p.1–4) show legacy numbering vs newer metal boards & door plates (Library `135` vs `119`, CSE `023` vs `039`, CSE Labs `027–030` vs `031–034`, Physics Lab `218` vs `213`, Chemistry Lab `240` vs `215`, ISE `224/225` vs `227`, ECE `120A/121` vs `131`). Primary display uses current boards/doors; legacy labels are retained in `boardLabel`. |

---

## 5. Missing Campus Information (Honest Gaps)

1. **Third Floor & Fourth Floor indoor plan photographs** are not present in `college map.pdf` — `/navigation` displays board listings only and disables indoor routing for those floors.
2. **Full faculty boards** for Mechanical Engineering, Civil Engineering, Robotics & Automation, and CSE (AI & ML) are not included.
3. **Individual faculty cabin numbers, official institutional emails, and consultation hours** are not printed on the photographed boards.
4. **CSE (AI & ML) entrance photograph** (p.46) does not show a room number or floor.
5. **Mechanical & Civil Block, Annex Block, and Workshop** detailed indoor room graphs are not yet mapped.
6. **Live physical measurements, lifts, accessible routes, and fire exits** are not verified and are never fabricated.

---

## 6. Administrator Import, Update & Rollback Instructions

1. Sign in as an authorized **Administrator** and open `/admin` → **Campus & Faculty**.
2. Click **Dry-Run Preview** to inspect exact counts (`17` buildings, `98` rooms, `40` labs, `127` teaching/leadership faculty, `29` supporting staff, `6` conflicts) without writing to Firebase.
3. Click **Import Real Dataset** to run the **idempotent** import into `campus/*` and `faculty/*`.
   - **Preserved:** ALL `users`, `memberships`, `reminders`, `resources`, `announcements`, `lostFound`, `assistance`, `auditLogs`, existing `facultyAvailability`, resolved conflicts, and previously linked `linkedUid` / manually entered cabins.
   - **Rollback Safe:** Clicking Import a second time preserves the original pre-real `campus/rollbackSnapshot`; click **Rollback** anytime to revert cleanly.
4. Review each entry in **Source Conflict Review Queue**, physically verify room signage onsite, enter a resolution note, and click **Mark Resolved** (writes an append-only audit log).
5. **Live Firebase Status (`campusmate-sprint-2`):** Approved and **imported live** via `scripts/import-real-campus-cli.ts` (`--dry-run` followed by `2× --apply` idempotency check). Pre-import backup saved outside repo (`scratch/pre-phase10-live-rtdb-backup.json`). Byte-for-byte preservation verified on existing `users` (`3`) and `memberships` (`4`).

---

## 6B. Future Deployment Asset Readiness (`public/campus/`)

- **Local Campus Assets:** `35` files totaling **`8.34 MB`** (`public/campus/` `0.69 MB`, `public/campus/facilities/` `3.30 MB`, `public/campus/floors/` `4.35 MB`; note `third-floor.jpg` and `fourth-floor.jpg` remain unused on disk while `REAL_FLOORS` leaves 3rd/4th floors `null`).
- **GitHub Exclusion Impact:** `.gitignore` lines `39–42` exclude `public/campus/master-plan.jpg`, `public/campus/floors/`, and `public/campus/facilities/` to prevent accidental public commits before institutional clearance. Consequently, a **GitHub-connected Vercel build will omit those images** unless you choose one of these deployment paths when ready:
  1. **Authorized Git Inclusion (Recommended once institutional clearance is confirmed):** Remove `public/campus/*` from `.gitignore` (except any unapproved/unused images) and commit them (`8.34 MB` fits well within Vercel Hobby free limits).
  2. **Direct Local CLI Deploy (when authorized):** Run `npx vercel --prod` from the local workspace while keeping `.gitignore` intact (excluding `campusmate/`, `.dist/`, `source-assets/`, `presentation-assets/` via `next.config.ts`).
  3. **Free External Image Hosting:** Upload approved assets to a verified free-tier CDN/bucket and update URLs without storing Base64 blobs in RTDB or enabling Firebase Blaze.

---

## 7. Verification Results

| Check | Result | Actual Output |
|---|---|---|
| Firebase Billing (`gcloud billing projects describe`) | **PASS** | `billingEnabled: false`, `billingAccountName: ""` (Spark free plan) |
| Live RTDB Dry-Run & 2× Idempotent Import (`scripts/import-real-campus-cli.ts`) | **PASS** | 1st run added `98` rooms + `156` faculty/staff; 2nd run showed `newRooms: 0`, `newFaculty: 0`, `duplicateFacultySkipped: 156` |
| Live RTDB Counts & Preservation (`campusmate-sprint-2`) | **PASS** | `17` buildings, `6` floors, `98` rooms, `40` labs, `11` departments, `48` nav nodes, `112` edges, `127` faculty/leadership, `29` supporting staff, `6` open conflicts, `2` audit logs; existing `users` (`3`) & `memberships` (`4`) byte-for-byte identical to pre-import backup |
| Live RTDB & Route Auth Lock | **PASS** | Unauthenticated `GET` to live `/campus.json`, `/faculty.json`, `/users.json`, `/memberships.json` → `401`; unauthenticated `/navigation`, `/faculty`, `/admin`, `/assistant` → `307` |
| Live Asset Serving (`localhost:3000`) | **PASS** | All `30` referenced `/campus/...` map & door photos returned `HTTP 200` |
| Live Gemini Real-Campus Grounding (`gemini-3.5-flash-lite`) | **PASS** | **7/7** passed (`033`/`119`, Cyber Security `406`/`401A` conflict, Maths HOD without fake emails, Chemistry `215` directions, Physics `213`, ISE `227`, Room `502` conflict; Room `502` hit 1 transient upstream retry and passed) |
| TypeScript (`npm run typecheck`) | **PASS** | `0` errors |
| ESLint (`npm run lint`) | **PASS** | `0` errors, `0` warnings |
| Real Campus Validation (`npx tsx tests/real-campus-validation.test.mjs`) | **PASS** | `7/7` passed |
| AI Security & Context (`npx tsx tests/assistant-security.test.mjs`) | **PASS** | `7/7` passed |
| Firebase RTDB Security Rules (`npm run test:rules`) | **PASS** | `12/12` groups passed |
| Playwright + Emulator E2E (`tests/e2e-real-campus.mjs` via `.next-e2e`) | **PASS** | Dry-Run, 2× idempotent import preserving student reminders, Rollback (`7` rooms), all 4 real floor plans, 3rd/4th list-only, Lab Finder (`033`/`215`/`502`/`401A`) + `Get Directions`, all 11 faculty departments + `Find Department (Room 227)`, desktop (`1440px`) & mobile (`390px`) screenshots, `0px` horizontal overflow across `1440px`/`768px`/`390px` |
| Production Build (`npm run build`) | **PASS** | Next.js `15.5.29`, `26` routes *(note: `next.config.ts` updated solely for `NEXT_DIST_DIR` test isolation afterward; `.next` build remains intact)* |
