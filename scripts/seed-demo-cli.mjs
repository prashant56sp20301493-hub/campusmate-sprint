/**
 * Safe, idempotent CLI utility to seed or remove ONLY clearly labelled isDemo=true
 * demonstration module records in campusmate-sprint-2.
 *
 * Guarantees:
 * - NEVER overwrites /campus (real Sahyadri dataset).
 * - NEVER modifies real /faculty records or real /facultyAvailability.
 * - NEVER deletes /users, /memberships, or non-demo records.
 *
 * Usage:
 *   node scripts/seed-demo-cli.mjs --apply
 *   node scripts/seed-demo-cli.mjs --remove-demo-only
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  SYNTHETIC_FACULTY,
  createSyntheticDemoDataset,
  createSyntheticFacultyAvailability,
} from "../src/lib/synthetic-campus-data.js";

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "campusmate-sprint-2";
const ADMIN_UID = process.env.CAMPUSMATE_ADMIN_UID || "cli-operator";
const ADMIN_NAME = process.env.CAMPUSMATE_ADMIN_NAME || "Campusmate Administrator";
const isApply = process.argv.includes("--apply");
const isRemove = process.argv.includes("--remove-demo-only");

if (!isApply && !isRemove) {
  console.log("Pass --apply or --remove-demo-only");
  process.exit(1);
}

const env = {
  ...process.env,
  XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME || path.join(os.tmpdir(), "cm-xdg"),
};

function fb(args) {
  return execFileSync("npx", ["firebase", ...args, "--project", PROJECT_ID], {
    env,
    shell: true,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

function fbUpdate(dbPath, obj) {
  const tmp = path.join(os.tmpdir(), `cm-demo-upd-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  fs.writeFileSync(tmp, JSON.stringify(obj), "utf8");
  try {
    fb(["database:update", dbPath, tmp, "--force"]);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

function fbGet(dbPath) {
  const tmp = path.join(os.tmpdir(), `cm-demo-get-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  try {
    fb(["database:get", dbPath, "--output", tmp]);
    const raw = fs.readFileSync(tmp, "utf8").trim();
    return raw ? JSON.parse(raw) : null;
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

const now = Date.now();

if (isApply) {
  const demo = createSyntheticDemoDataset(ADMIN_UID, ADMIN_NAME, now);
  const avail = createSyntheticFacultyAvailability(ADMIN_UID, now);
  const demoFaculty = Object.fromEntries(
    Object.entries(SYNTHETIC_FACULTY).map(([id, f]) => [id, { ...f, isDemo: true }])
  );

  // Merge strictly by record key (update, NEVER root set) so real records stay 100% untouched!
  fbUpdate("/faculty", demoFaculty);
  fbUpdate("/facultyAvailability", avail);
  fbUpdate("/resources", demo.resources);
  fbUpdate("/announcements", demo.announcements);
  fbUpdate(`/reminders/${ADMIN_UID}`, demo.reminders);
  fbUpdate("/lostFound", demo.lostFound);
  fbUpdate("/assistance", demo.assistance);
  fbUpdate("/corrections", demo.corrections);
  fbUpdate(`/notifications/${ADMIN_UID}`, demo.notifications);

  const auditId = `audit_demo_seed_${now}`;
  fbUpdate("/auditLogs", {
    [auditId]: {
      id: auditId,
      actorUid: ADMIN_UID,
      actorName: ADMIN_NAME,
      actorRole: "ADMIN",
      action: "SEED_LABELLED_DEMO_PHASE10B",
      entityType: "SYSTEM",
      entityId: "demo_records",
      summary: `Seeded labelled isDemo records (resources:${Object.keys(demo.resources).length}, announcements:${Object.keys(demo.announcements).length}, reminders:${Object.keys(demo.reminders).length}, lostFound:${Object.keys(demo.lostFound).length}, assistance:${Object.keys(demo.assistance).length}, notifications:${Object.keys(demo.notifications).length}, demoFaculty:${Object.keys(demoFaculty).length}). Real /campus & real /faculty preserved.`,
      createdAt: now,
    },
  });

  console.log("DEMO_SEED_APPLIED:", {
    demoFaculty: Object.keys(demoFaculty).length,
    facultyAvailability: Object.keys(avail).length,
    resources: Object.keys(demo.resources).length,
    announcements: Object.keys(demo.announcements).length,
    reminders: Object.keys(demo.reminders).length,
    lostFound: Object.keys(demo.lostFound).length,
    assistance: Object.keys(demo.assistance).length,
    corrections: Object.keys(demo.corrections).length,
    notifications: Object.keys(demo.notifications).length,
  });
}

if (isRemove) {
  let removed = 0;
  for (const col of ["resources", "announcements", "lostFound", "assistance", "corrections", "faculty"]) {
    const data = fbGet(`/${col}`) || {};
    const patch = {};
    for (const [id, rec] of Object.entries(data)) {
      if (rec && rec.isDemo === true) {
        patch[id] = null;
        removed++;
      }
    }
    if (Object.keys(patch).length > 0) fbUpdate(`/${col}`, patch);
  }
  const facAvail = fbGet("/facultyAvailability") || {};
  const availPatch = {};
  for (const [id] of Object.entries(facAvail)) {
    if (id.startsWith("fac_demo_")) {
      availPatch[id] = null;
      removed++;
    }
  }
  if (Object.keys(availPatch).length > 0) fbUpdate("/facultyAvailability", availPatch);
  for (const userCol of [`/reminders/${ADMIN_UID}`, `/notifications/${ADMIN_UID}`]) {
    const data = fbGet(userCol) || {};
    const patch = {};
    for (const [id, rec] of Object.entries(data)) {
      if (rec && rec.isDemo === true) {
        patch[id] = null;
        removed++;
      }
    }
    if (Object.keys(patch).length > 0) fbUpdate(userCol, patch);
  }
  console.log("DEMO_REMOVE_ONLY_COMPLETE: removed=", removed);
}
