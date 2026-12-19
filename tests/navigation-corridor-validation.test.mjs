import assert from "node:assert/strict";
import {
  FLOOR_GEOMETRY,
  CORRIDOR_NAV_NODES,
  CORRIDOR_NAV_EDGES,
  ROOM_COORDINATE_MAP,
  OUTDOOR_MASTER_PLAN,
} from "../src/lib/campus-nav-data.js";
import { computeShortestIndoorRoute, validateNavigationGraph } from "../src/lib/navigation-graph.js";

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("PASS:", name);
}

check("All 6 Main Building floor plans have verified images, dimensions, and walkable regions", () => {
  for (let lvl = 0; lvl <= 5; lvl++) {
    const f = FLOOR_GEOMETRY[`f_main_${lvl}`];
    assert.ok(f, `Missing FLOOR_GEOMETRY for f_main_${lvl}`);
    assert.ok(f.mapImageUrl.endsWith(".jpg"), `Missing map image for floor ${lvl}`);
    assert.ok(f.width >= 1000 && f.height >= 1000, `Invalid dimensions for floor ${lvl}`);
    assert.ok(f.walkableRegions.length >= 4, `Too few walkable regions on floor ${lvl}`);
  }
});

check("Every single nav node and same-floor edge polyline stays strictly inside walkable corridors and avoids blocked voids", () => {
  const report = validateNavigationGraph(CORRIDOR_NAV_NODES, CORRIDOR_NAV_EDGES, FLOOR_GEOMETRY);
  if (report.errors.length > 0) {
    console.error("GEOMETRY ERRORS:\n" + report.errors.join("\n"));
  }
  assert.equal(report.errors.length, 0, `Found ${report.errors.length} walkable/blocked geometry violations`);
  console.log(`  Validated ${CORRIDOR_NAV_NODES.length} nodes & ${CORRIDOR_NAV_EDGES.length} directed edges (${report.samplesChecked} sample points checked)`);
});

check("Ground Floor Entry → CSE Lab 1 (031) routes via South Corridor (zero wall shortcut across Guest Lounge/Room 31)", () => {
  const route = computeShortestIndoorRoute(CORRIDOR_NAV_NODES, CORRIDOR_NAV_EDGES, "gn_entry_main", "gn_lab1_031");
  assert.equal(route.reachable, true);
  assert.equal(route.floorTransitions, 0);
  const ys = route.steps.map((s) => s.y);
  // Every corridor node on the way must be on the South corridor (y >= 1555), NEVER up through y=1400..1530!
  assert.ok(ys.every((y) => y >= 1550), `Route cut north into rooms! Y values: ${ys.join(",")}`);
  console.log(`  Entry -> Lab 031: ${route.steps.length} steps, Y=${ys.join("→")}`);
});

check("All 6 floors are mutually reachable from Ground Floor Main Entrance via verified staircase stacks", () => {
  const targets = [
    ["f_main_0", "gn_cse_039", "CSE Dept (039)"],
    ["f_main_1", "f1n_lib_119", "Main Library (119)"],
    ["f_main_2", "f2n_ise_227", "ISE Dept (227)"],
    ["f_main_3", "f3n_env_321", "ENV LAB 321"],
    ["f_main_4", "f4n_406", "CoE Cyber Security (406)"],
    ["f_main_5", "f5n_501", "Chairman's Cabin (501)"],
  ];
  for (const [floorId, targetId, label] of targets) {
    const r = computeShortestIndoorRoute(CORRIDOR_NAV_NODES, CORRIDOR_NAV_EDGES, "gn_entry_main", targetId);
    assert.equal(r.reachable, true, `Unreachable: ${label} (${floorId})`);
    console.log(`  Entry -> ${label}: ${r.steps.length} steps, ${r.floorTransitions} stair transition(s)`);
  }
});

check("Cross-floor routes include valid floorChange staircase transitions only", () => {
  const r = computeShortestIndoorRoute(CORRIDOR_NAV_NODES, CORRIDOR_NAV_EDGES, "gn_cse_039", "f5n_510");
  assert.equal(r.reachable, true);
  assert.ok(r.floorTransitions >= 5, `Expected 5 stair steps 0F→5F, got ${r.floorTransitions}`);
  const changes = r.steps.filter((s) => s.floorChange);
  assert.ok(changes.every((c) => c.instruction.toLowerCase().includes("staircase")), "Floor change must be via staircase");
});

check("Unknown / unverified nav node returns honest fallback message", () => {
  const r = computeShortestIndoorRoute(CORRIDOR_NAV_NODES, CORRIDOR_NAV_EDGES, "gn_entry_main", "nonexistent_room");
  assert.equal(r.reachable, false);
  assert.ok(r.fallbackMessage.includes("Walking route not yet verified"), `Unexpected fallback: ${r.fallbackMessage}`);
});

check("All mapped rooms reference valid corridor navNodeIds", () => {
  const ids = new Set(CORRIDOR_NAV_NODES.map((x) => x.id));
  for (const [roomId, coord] of Object.entries(ROOM_COORDINATE_MAP)) {
    assert.ok(ids.has(coord.navNodeId), `Room ${roomId} references missing navNodeId ${coord.navNodeId}`);
  }
});

check("Outdoor Master Plan edges connect valid nodes", () => {
  const ids = new Set(OUTDOOR_MASTER_PLAN.nodes.map((x) => x.id));
  for (const [a, b] of OUTDOOR_MASTER_PLAN.edges) {
    assert.ok(ids.has(a) && ids.has(b), `Invalid outdoor edge: ${a} -> ${b}`);
  }
});

console.log(`\nNAVIGATION_CORRIDOR_VALIDATION_PASSED: ${passed}/${passed}`);
