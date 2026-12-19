import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  REAL_BUILDINGS,
  REAL_CAMPUS_CONFLICTS,
  REAL_DEPARTMENTS,
  REAL_FACULTY,
  REAL_FLOORS,
  REAL_LABS,
  REAL_NAV_EDGES,
  REAL_NAV_NODES,
  REAL_ROOMS,
  getRealCampusSummary,
} from "../src/lib/real-campus-data.js";
import { computeShortestIndoorRoute } from "../src/lib/navigation-graph.js";

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test("Real campus rooms have unique building+floor+room IDs and preserve leading zeros", () => {
  const ids = new Set();
  for (const r of Object.values(REAL_ROOMS)) {
    assert.ok(!ids.has(r.id), `Duplicate room ID: ${r.id}`);
    ids.add(r.id);
    assert.ok(r.sourcePages && r.sourcePages.length > 0, `Missing sourcePages on ${r.id}`);
    assert.equal(r.isDemo, false, `Real room must have isDemo=false: ${r.id}`);
  }
  assert.equal(REAL_ROOMS.MAIN_0_011.roomNumber, "011");
  assert.equal(REAL_ROOMS.MAIN_0_012.roomNumber, "012");
  assert.equal(REAL_ROOMS.MAIN_0_039.roomNumber, "039");
  assert.equal(REAL_ROOMS.MAIN_0_031.roomNumber, "031");
  assert.equal(REAL_ROOMS.MAIN_0_033.roomNumber, "033");
});

test("All 6 Main Building floor plans are mapped with exact natural pixel dimensions", () => {
  for (let lvl = 0; lvl <= 5; lvl++) {
    const f = REAL_FLOORS[`f_main_${lvl}`];
    assert.equal(f.mapPlanAvailable, true, `Floor ${lvl} should be mapped`);
    assert.ok(f.mapImageUrl && f.mapImageUrl.endsWith(".jpg"), `Floor ${lvl} missing image URL`);
    assert.equal(f.mapWidth, 1400, `Floor ${lvl} should use natural width 1400`);
    assert.ok(f.mapHeight >= 1800, `Floor ${lvl} should use natural portrait height`);
  }
});

test("Corridor navigation graph edges reference valid nodes and Dijkstra routes accurately across all 6 floors", () => {
  const nodes = Object.values(REAL_NAV_NODES);
  const edges = Object.values(REAL_NAV_EDGES);
  for (const e of edges) {
    assert.ok(REAL_NAV_NODES[e.fromNodeId], `Unknown fromNodeId: ${e.fromNodeId}`);
    assert.ok(REAL_NAV_NODES[e.toNodeId], `Unknown toNodeId: ${e.toNodeId}`);
    assert.ok(e.distance > 0, `Non-positive distance on edge ${e.id}`);
  }

  // Ground Entrance -> CSE Lab 1 (031) via south corridor (never cuts north through walls!)
  const lab1Route = computeShortestIndoorRoute(nodes, edges, "gn_entry_main", "gn_lab1_031");
  assert.equal(lab1Route.reachable, true);
  assert.ok(lab1Route.steps.every((s) => s.y >= 1550));

  // Ground Entrance -> Second Floor Physics Lab corridor
  const phyRoute = computeShortestIndoorRoute(nodes, edges, "gn_entry_main", "f2n_phy_218");
  assert.equal(phyRoute.reachable, true);
  assert.ok(phyRoute.floorTransitions >= 2);

  // Ground Entrance -> First Floor Main Library (119)
  const libRoute = computeShortestIndoorRoute(nodes, edges, "gn_entry_main", "f1n_lib_119");
  assert.equal(libRoute.reachable, true);

  // Ground Entrance -> Fifth Floor Chairman's Cabin (501) via Center-East staircase stack
  const f5Route = computeShortestIndoorRoute(nodes, edges, "gn_entry_main", "f5n_501");
  assert.equal(f5Route.reachable, true);
  assert.ok(f5Route.floorTransitions >= 5);

  // Fifth Floor internal loop MUST be reachable
  const f5Loop = computeShortestIndoorRoute(nodes, edges, "f5n_stair_ce", "f5n_501");
  assert.equal(f5Loop.reachable, true);
});

test("All laboratories reference valid rooms and conflicts exist", () => {
  for (const l of Object.values(REAL_LABS)) {
    assert.ok(REAL_ROOMS[l.roomId], `Lab ${l.id} references missing roomId ${l.roomId}`);
    if (l.conflictId) {
      assert.ok(REAL_CAMPUS_CONFLICTS[l.conflictId], `Missing conflictId ${l.conflictId}`);
    }
  }
  for (const r of Object.values(REAL_ROOMS)) {
    if (r.conflictId) {
      assert.ok(REAL_CAMPUS_CONFLICTS[r.conflictId], `Missing room conflictId ${r.conflictId}`);
    }
  }
  assert.ok(REAL_CAMPUS_CONFLICTS.conf_room_502);
  assert.ok(REAL_CAMPUS_CONFLICTS.conf_room_505);
  assert.ok(REAL_CAMPUS_CONFLICTS.conf_cyber_401a_406);
  assert.ok(REAL_CAMPUS_CONFLICTS.conf_iot_403_b301);
});

test("Real faculty directory contains zero fabricated cabins, emails, hours, or auth links", () => {
  const faculty = Object.values(REAL_FACULTY);
  assert.ok(faculty.length >= 100, `Expected 100+ real faculty/staff records, got ${faculty.length}`);
  const supporting = faculty.filter((f) => f.staffType === "SUPPORTING");
  const teaching = faculty.filter((f) => f.staffType === "TEACHING");
  assert.ok(supporting.length >= 25, `Expected 25+ supporting staff, got ${supporting.length}`);
  assert.ok(teaching.length >= 80, `Expected 80+ teaching faculty, got ${teaching.length}`);

  for (const f of faculty) {
    assert.equal(f.linkedUid, null, `Directory record must never auto-link auth UID: ${f.id}`);
    assert.equal(f.officialEmail, null, `Must not fabricate email: ${f.id}`);
    assert.equal(f.cabinNumber, null, `Must not fabricate individual cabin: ${f.id}`);
    assert.equal(f.consultationHours, null, `Must not fabricate consultation hours: ${f.id}`);
    assert.equal(f.isDemo, false);
    assert.ok(f.sourcePages && f.sourcePages.length > 0);
  }
});

const campusImagePaths = new Set();
for (const b of Object.values(REAL_BUILDINGS)) if (b.photoUrl) campusImagePaths.add(b.photoUrl);
for (const f of Object.values(REAL_FLOORS)) if (f.mapImageUrl) campusImagePaths.add(f.mapImageUrl);
for (const r of Object.values(REAL_ROOMS)) if (r.photoUrl) campusImagePaths.add(r.photoUrl);
campusImagePaths.add("/campus/master-plan.jpg");

test("Campus image references use local image paths", () => {
  for (const rel of campusImagePaths) {
    assert.match(rel, /^\/campus\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.jpg$/i);
  }
});

const campusAssetsPresent = fs.existsSync(path.resolve("public", "campus", "master-plan.jpg"));
const skipPrivateAssets = process.argv.includes("--without-private-assets");
if (process.env.REQUIRE_CAMPUS_ASSETS === "1" || (campusAssetsPresent && !skipPrivateAssets)) {
  test("All referenced local /campus/... photographs and floor plan images exist on disk", () => {
    for (const rel of campusImagePaths) {
      const abs = path.resolve("public", rel.slice(1));
      assert.ok(fs.existsSync(abs), `Missing local asset on disk: ${abs}`);
    }
  });
} else {
  console.log("SKIP: Private campus image file checks. Set REQUIRE_CAMPUS_ASSETS=1 to require local assets.");
}

test("Departments & summary counts are internally consistent", () => {
  const summary = getRealCampusSummary();
  assert.equal(summary.buildings, Object.keys(REAL_BUILDINGS).length);
  assert.equal(summary.departments, Object.keys(REAL_DEPARTMENTS).length);
  assert.equal(summary.rooms, Object.keys(REAL_ROOMS).length);
  assert.equal(summary.laboratories, Object.keys(REAL_LABS).length);
  assert.equal(summary.conflicts, Object.keys(REAL_CAMPUS_CONFLICTS).length);
  console.log("REAL_CAMPUS_SUMMARY:", JSON.stringify(summary, null, 2));
});

console.log(`\nREAL_CAMPUS_VALIDATION_PASSED: ${passed}/${passed}`);
