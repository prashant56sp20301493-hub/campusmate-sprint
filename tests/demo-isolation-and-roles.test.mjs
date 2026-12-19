import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REAL_FACULTY } from "../src/lib/real-campus-data.js";
import {
  SYNTHETIC_FACULTY,
  createSyntheticDemoDataset,
  createSyntheticFacultyAvailability,
} from "../src/lib/synthetic-campus-data.js";

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

const realIds = new Set(Object.keys(REAL_FACULTY));
const demoFacultyEntries = Object.entries(SYNTHETIC_FACULTY);
const demoDataset = createSyntheticDemoDataset("test_admin", "Test Admin", 1700000000000);
const demoAvail = createSyntheticFacultyAvailability("test_admin", 1700000000000);

check("Zero ID overlap between fictional demo faculty and 156 real Sahyadri faculty", () => {
  for (const [id, fac] of demoFacultyEntries) {
    assert.ok(!realIds.has(id), `ID collision with real faculty: ${id}`);
    assert.ok(fac.isDemo === true, `Demo faculty must have isDemo=true: ${id}`);
    assert.ok(id.startsWith("fac_demo_"), `Demo faculty ID must use fac_demo_ prefix: ${id}`);
  }
  console.log(`  Checked ${demoFacultyEntries.length} demo faculty vs ${realIds.size} real faculty (0 collisions)`);
});

check("Zero fake availability attached to any real Sahyadri faculty member", () => {
  for (const id of Object.keys(demoAvail)) {
    assert.ok(!realIds.has(id), `Fake availability assigned to real faculty: ${id}`);
    assert.ok(id.startsWith("fac_demo_"), `Demo availability must target fac_demo_ only: ${id}`);
  }
});

check("All real Sahyadri faculty have isDemo=false and linkedUid=null", () => {
  for (const [id, fac] of Object.entries(REAL_FACULTY)) {
    assert.equal(fac.isDemo, false, `Real faculty ${id} must have isDemo=false`);
    assert.equal(fac.linkedUid, null, `Real faculty ${id} must not pre-link an auth UID`);
  }
});

check("Every demo module record is flagged isDemo=true for safe Remove Demo Only cleanup", () => {
  const cols = ["resources", "announcements", "reminders", "lostFound", "assistance", "notifications"];
  for (const col of cols) {
    const records = Object.values(demoDataset[col] || {});
    assert.ok(records.length >= 2, `Expected >=2 demo records in ${col}, got ${records.length}`);
    for (const r of records) {
      assert.equal(r.isDemo, true, `Record ${r.id} in ${col} must be flagged isDemo=true`);
    }
    console.log(`  ${col}: ${records.length} labelled isDemo=true records`);
  }
});

check("All demo resource sample PDFs exist on disk under public/sample-resources/", () => {
  const resList = Object.values(demoDataset.resources);
  assert.ok(resList.length >= 6, `Expected 6 sample PDFs, got ${resList.length}`);
  for (const r of resList) {
    const abs = path.resolve("public", r.fileUrl.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing sample PDF on disk: ${abs}`);
  }
});

check("Simulated Remove Demo Only deletes 100% of demo records and 0% of real records", () => {
  const combinedFaculty = { ...REAL_FACULTY, ...SYNTHETIC_FACULTY };
  const surviving = Object.entries(combinedFaculty).filter(([, rec]) => rec.isDemo !== true);
  assert.equal(surviving.length, realIds.size, "Real faculty count must stay 100% intact after Remove Demo Only");
});

console.log(`\nDEMO_ISOLATION_TESTS_PASSED: ${passed}/${passed}`);
