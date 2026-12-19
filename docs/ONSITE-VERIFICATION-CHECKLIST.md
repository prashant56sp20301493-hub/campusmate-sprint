# Sahyadri Campus Onsite Verification Checklist & Storage Policy

**Project:** Campusmate Sprint 2.0 (`campusmate-sprint-2`, Spark Free Plan)  
**Updated:** 2026-12-19

---

## 1. Reconciled Faculty Directory Inventory Counts

Earlier audit counts showed `Teaching (123) + Leadership (5) + Supporting (29) = 157` against `156` real records.

**Root Cause Confirmed:** `rfac_chem_manjappa` (**Dr. S. Manjappa**) had `staffType: "TEACHING"` and `roleCategory: "LEADERSHIP"`, so the old tab filter counted him under both tabs.

**Fixed in `src/app/faculty/FacultyClient.jsx`:** Tabs now classify strictly by `staffType`:

| Category | Count |
| --- | --- |
| Teaching Faculty (`staffType: "TEACHING"`) | **123** |
| Leadership & Administration (`staffType: "LEADERSHIP"`) | **4** |
| Supporting Staff (`staffType: "SUPPORTING"`) | **29** |
| **Total Real Sahyadri Records** | **156** |
| Separate Fictional Demo Profiles (`isDemo: true`, `fac_demo_*`) | **4** |

By `roleCategory`: `FACULTY (99) + COORDINATOR (14) + HOD (9) + LEADERSHIP (5) + SUPPORTING (29) = 156`.

---

## 2. Six Flagged Room-Label Conflicts Requiring Onsite Check

Never silently guess these — verify the current physical door signage and resolve them in `/admin → Campus & Faculty → Source Conflict Review Queue`:

- [ ] **`conf_room_502` — Room 502 (Fifth Floor):** Wall plan shows *Dreamers R&D*, whereas door photo/boards conflict with *Engineering Graphics Lab* / *RDL Technologies*. Confirm current occupant.
- [ ] **`conf_room_505` — Room 505 (Fifth Floor):** Institute board vs door signage conflict (*Basic Electrical Engineering Lab* vs *DreamTech Innovation Pvt Ltd*).
- [ ] **`conf_cyber_401a_406` — CoE Digital Forensics & Cyber Security:** Door plaque reads **401A**, department boards list **406**. Confirm exact door number & wing.
- [ ] **`conf_iot_403_b301` — Centre of Excellence – IoT:** Conflicting sticker/board references (**403** vs **B301** in Mech/Civil Block).
- [ ] **`conf_room_214` — Room 214 (Second Floor):** Older wall plan prints *Faculty Dept* vs board references (*Seminar Hall* / adjacent numbering).
- [ ] **`conf_floorplan_drift` — Wall Floor Plans vs Current Door Signage:** On Ground/1st/2nd floors, printed wall plans use older room numbers (e.g., GF `27–30` vs current doors `034–031`; Library `135` vs `119`). Confirm final institutional numbering before publishing public directions.

---

## 3. Missing Institutional & Map Data (Cannot Be Confirmed from PDFs)

- [ ] **Missing Faculty Boards:** Mechanical Engineering (`ME`), Civil Engineering (`CE`), Robotics & Automation (`RA`), and CSE (AI & ML) (`AIML`) full faculty lists.
- [ ] **Faculty Contact & Cabin Metadata:** Official `@sahyadri.edu.in` emails, individual cabin numbers, and consultation hours for real staff (never fabricated in Campusmate).
- [ ] **CSE (AI & ML) Entrance Photo (p.46):** Confirm building, floor, and room number.
- [ ] **Workshop, Mech/Civil & Annex Block Indoor Routing:** Floor plan insets show Workshop (`Ground–4th`), but room-to-room walkable corridors and stairs inside Workshop, Mech/Civil Block, and Annex Block are not yet surveyed.
- [ ] **Physical Distance Measurements:** Current navigation shows relative graph step estimates — measure corridor lengths onsite if exact meter estimates are required.
- [ ] **Accessibility & Lift Connectivity:** No lifts, ramps, or fire-exit routes were fabricated; verify and map step-free paths physically.

---

## 4. Free PDF & Image Upload Evaluation (Spark Free Plan)

**Decision:** Do **not** enable Firebase Storage or store Base64 blobs in RTDB.

| Option Evaluated | Free-Tier Status (2025/2026) | Result |
| --- | --- | --- |
| Firebase Cloud Storage | Requires upgrading project to **Blaze (pay-as-you-go)** billing | **Rejected** (violates Spark zero-cost mandate) |
| Base64 inside Firebase RTDB | Eats 1 GB RTDB quota rapidly & hurts performance; blocked by `database.rules.json` | **Rejected** (security & performance risk) |
| Verified `https://` URLs + Bundled Original Sample PDFs (`public/sample-resources/`) | **100% Free**, zero billing, safe validation & inline `<iframe>` preview | **Retained** |

**What IS implemented safely:**
- 6 original bundled sample PDFs (`DSA`, `OS`, `DLCO`, `Maths`, `DBMS`, `Physics Lab Manual`).
- Safe URL validation (`https://` or `/sample-resources/*.pdf`) rejecting `data:` Base64 URLs and `javascript:` links.
- Atomic `runTransaction` download counter & authorized deletion.
- Optional future upgrade path: add **Cloudflare R2** (10 GB/mo free, requires external account & presigned Worker API) only if approved in a post-Spark phase.
