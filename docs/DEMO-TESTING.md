# Demonstration & Controlled Testing Guide — Campusmate (Phase 6B)

---

## Policy for Demonstration Accounts & Data
- **No Real Student Records or Legacy Hashes:** Legacy PostgreSQL users and `bcryptjs` hashes are never migrated into Firebase.
- **Controlled Demo Account Gating (`skipVerificationEmail`):** On `/register`, checking **"Controlled Demo Test Account"** allows registering a synthetic test address you control without sending verification emails to invented college addresses. It intentionally assigns `role: "GUEST"` and `membershipStatus: "PENDING_ENROLLMENT"` (`isDemo: true`) and **blocks** all institutional modules until an authorized `ADMIN` explicitly clicks **Approve Demo** in `/admin`.
- **No Hardcoded Passwords:** Passwords are never stored in client code or documentation.
- **Explicit Idempotent Seeding Only:** Synthetic demo data is **not** automatically written on startup. After `database.rules.json` is verified and published (see [FIREBASE-ACTIVATION-GUIDE.md](FIREBASE-ACTIVATION-GUIDE.md)), an authorized `ADMIN` clicks **Seed Synthetic Demo Data** in `/admin` (calling `seedSyntheticDemoDataToRtdb`). Repeated clicks write deterministic IDs without duplicating records.

---

## What the Synthetic Seeder Creates (Deterministic IDs)
- **Campus Catalog (`/campus`):** 3 schematic buildings, 3 indoor floors (`Ground`, `First`, `Second`), 7 rooms (`010`, `023`, `135`, `126`, `213`, `214`, `224`), 4 dedicated laboratories (`PHY`, `BEE`, `CSE`, `ISE`), 10 navigation nodes, and 20 bidirectional corridor/staircase edges.
- **Synthetic Faculty (`/faculty`, `/facultyAvailability`):** 4 clearly labeled synthetic demo faculty profiles (`Dr. Kavya Rao`, `Prof. Arjun Hegde`, `Dr. Meera Shenoy`, `Prof. Rohan Pai`).
- **Academic Resources (`/resources`):** 3 sample study material records pointing to the bundled PDFs in `/sample-resources/` (2 `APPROVED`, 1 `PENDING` for moderation testing).
- **Announcements (`/announcements`):** 3 sample college/department/exam notices.
- **Reminders (`/reminders/{adminUid}`):** 2 sample personal deadlines for the seeding admin account.
- **Lost & Found (`/lostFound`):** 1 sample LOST item and 1 sample FOUND item.
- **Hostel Assistance (`/assistance`):** 1 open sample stationery request (`Main Building Reception`).
- **Correction Reports (`/corrections`):** 1 open sample room verification report.
