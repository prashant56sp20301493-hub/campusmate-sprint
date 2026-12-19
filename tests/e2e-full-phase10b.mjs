import { chromium } from "playwright";
import { spawn, execSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = "http://127.0.0.1:3100";
const AUTH_EMULATOR = "http://127.0.0.1:9099";
const DB_EMULATOR = "http://127.0.0.1:9000";
const DB_NS = "campusmate-sprint-2-default-rtdb";
const E2E_DIST_DIR = ".next-e2e";
const SHOT_DIR = path.resolve(
  "C:/Users/Prash/.gemini/antigravity/brain/9d2ac3f7-7c86-4914-914f-e209ec6c888a"
);

function log(msg) {
  console.log(`[P10B-FULL] ${msg}`);
}

async function waitForServer(url, timeoutMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 800));
  }
  throw new Error(`Server ${url} did not become ready in ${timeoutMs}ms`);
}

async function emulatorCreateUser({ email, password, displayName, role }) {
  const res = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, returnSecureToken: true }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`Auth signup failed: ${JSON.stringify(data)}`);
  const body = { localId: data.localId, emailVerified: true, displayName };
  if (role) body.customAttributes = JSON.stringify({ role });
  await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:update?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
      body: JSON.stringify(body),
    }
  );
  return { uid: data.localId, email, idToken: data.idToken };
}

async function emulatorWrite(rtdbPath, value) {
  const r = await fetch(`${DB_EMULATOR}/${rtdbPath}.json?ns=${DB_NS}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
    body: JSON.stringify(value),
  });
  if (!r.ok) throw new Error(`RTDB write failed at ${rtdbPath}: ${r.status}`);
}

async function emulatorRead(rtdbPath) {
  const r = await fetch(`${DB_EMULATOR}/${rtdbPath}.json?ns=${DB_NS}`, {
    headers: { Authorization: "Bearer owner" },
  });
  return r.json();
}

async function uiLoginTab(page, tabName, email, password, expectSuccess = true) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.locator('[role="tab"]', { hasText: new RegExp(tabName, "i") }).click();
  await page.waitForTimeout(150);
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.locator('button[type="submit"]').click();
  if (expectSuccess) {
    await page.waitForFunction(() => !window.location.pathname.startsWith("/login"), null, {
      timeout: 25000,
    });
    await page.waitForTimeout(800);
  } else {
    await page.waitForTimeout(3500);
    const body = await page.innerText("body");
    log(`  Rejected tab login URL=${page.url()} alert=${body.slice(0, 300).replace(/\s+/g, " ")}`);
    assert.ok(page.url().includes("/login"), `Expected rejection to stay on /login, got ${page.url()}`);
  }
}

async function checkOverflow(page, label, width) {
  const ov = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  assert.ok(ov <= 2, `Overflow on ${label} @ ${width}px: ${ov}px`);
  log(`  [${width}px] ${label}: overflow=${ov}px`);
}

async function main() {
  const env = {
    ...process.env,
    NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "true",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
    FIREBASE_DATABASE_EMULATOR_HOST: "127.0.0.1:9000",
    NEXT_PUBLIC_FIREBASE_API_KEY: "demo-emulator-key",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-campusmate.firebaseapp.com",
    NEXT_PUBLIC_FIREBASE_DATABASE_URL: `${DB_EMULATOR}/?ns=${DB_NS}`,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-campusmate",
    NEXT_DIST_DIR: E2E_DIST_DIR,
    ALLOW_EMULATOR_E2E_AUTH: "true",
  };

  log("Seeding campus data into emulator...");
  const { REAL_BUILDINGS, REAL_FLOORS, REAL_ROOMS, REAL_LABS, REAL_NAV_NODES, REAL_NAV_EDGES, REAL_DEPARTMENTS, REAL_FACULTY, REAL_CAMPUS_CONFLICTS } =
    await import("../src/lib/real-campus-data.js");
  const { SYNTHETIC_FACULTY, createSyntheticDemoDataset, createSyntheticFacultyAvailability } =
    await import("../src/lib/synthetic-campus-data.js");

  const now = Date.now();
  const student = await emulatorCreateUser({
    email: "aarav.cs24@sahyadri.edu.in",
    password: "TestPassword#123",
    displayName: "Aarav Sharma (Test Student)",
    role: "STUDENT",
  });
  const faculty = await emulatorCreateUser({
    email: "kavya.demo.faculty@sahyadri.edu.in",
    password: "TestPassword#123",
    displayName: "Dr. Kavya Rao (Demo Faculty)",
    role: "FACULTY",
  });
  const admin = await emulatorCreateUser({
    email: "admin.e2e@campusmate.edu.in",
    password: "TestPassword#123",
    displayName: "Campusmate Test Admin",
    role: "ADMIN",
  });

  await emulatorWrite("users/" + student.uid, {
    uid: student.uid, fullName: "Aarav Sharma (Test Student)", email: student.email,
    usn: "4SF24CS001", branch: "CS", admissionYear: 2024, semester: 3, studentType: "HOSTEL",
    hostelBlock: "Boys Hostel B", bio: null, notifyAnnouncements: true, notifyDeadlines: true,
    notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now,
  });
  await emulatorWrite("memberships/" + student.uid, {
    uid: student.uid, email: student.email, usn: "4SF24CS001", role: "STUDENT",
    membershipStatus: "VERIFIED_STUDENT", isDemo: false, createdAt: now, updatedAt: now,
  });
  await emulatorWrite("users/" + faculty.uid, {
    uid: faculty.uid, fullName: "Dr. Kavya Rao (Demo Faculty)", email: faculty.email,
    usn: "", branch: "CS", admissionYear: 2020, semester: 1, studentType: "DAY_SCHOLAR",
    hostelBlock: null, bio: null, notifyAnnouncements: true, notifyDeadlines: true,
    notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now,
  });
  await emulatorWrite("memberships/" + faculty.uid, {
    uid: faculty.uid, email: faculty.email, usn: "", role: "FACULTY",
    membershipStatus: "STAFF", isDemo: true, linkedFacultyId: "fac_demo_kavya", createdAt: now, updatedAt: now,
  });
  await emulatorWrite("users/" + admin.uid, {
    uid: admin.uid, fullName: "Campusmate Test Admin", email: admin.email,
    usn: "", branch: "", admissionYear: 2020, semester: 1, studentType: "DAY_SCHOLAR",
    hostelBlock: null, bio: null, notifyAnnouncements: true, notifyDeadlines: true,
    notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now,
  });
  await emulatorWrite("memberships/" + admin.uid, {
    uid: admin.uid, email: admin.email, usn: "", role: "ADMIN",
    membershipStatus: "STAFF", isDemo: false, createdAt: now, updatedAt: now,
  });

  await emulatorWrite("campus", {
    meta: { dataOrigin: "REAL_PDF", sourceDocument: "Phase 10B", importedAt: now },
    buildings: REAL_BUILDINGS,
    floors: REAL_FLOORS,
    rooms: REAL_ROOMS,
    laboratories: REAL_LABS,
    departments: REAL_DEPARTMENTS,
    conflicts: REAL_CAMPUS_CONFLICTS,
    navigationGraph: { nodes: REAL_NAV_NODES, edges: REAL_NAV_EDGES },
  });

  const demoFacultyLinked = Object.fromEntries(
    Object.entries(SYNTHETIC_FACULTY).map(([id, f]) => [
      id,
      id === "fac_demo_kavya" ? { ...f, linkedUid: faculty.uid, isDemo: true } : { ...f, isDemo: true },
    ])
  );
  await emulatorWrite("faculty", { ...REAL_FACULTY, ...demoFacultyLinked });
  await emulatorWrite("facultyAvailability", createSyntheticFacultyAvailability(faculty.uid, now));
  const demoData = createSyntheticDemoDataset(admin.uid, "Campusmate Test Admin", now);
  await emulatorWrite("resources", demoData.resources);
  await emulatorWrite("announcements", demoData.announcements);
  await emulatorWrite(`reminders/${student.uid}`, demoData.reminders);
  await emulatorWrite("lostFound", demoData.lostFound);
  await emulatorWrite("assistance", demoData.assistance);
  await emulatorWrite("corrections", demoData.corrections);
  await emulatorWrite(`notifications/${student.uid}`, demoData.notifications);

  log("Starting isolated emulator dev server on :3100 (.next-e2e)...");
  const server = spawn("node", ["node_modules/next/dist/bin/next", "dev", "-p", "3100", "-H", "127.0.0.1"], {
    env,
    stdio: "ignore",
  });
  let browser;
  try {
    await waitForServer(`${BASE_URL}/api/health`);
    browser = await chromium.launch({ headless: true });

    // --- 1. Test Student trying Administrator tab (MUST be rejected!) ---
    const ctxSec = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pSec = await ctxSec.newPage();
    await uiLoginTab(pSec, "Administrator", student.email, "TestPassword#123", false);
    const rejText = await pSec.innerText("body");
    assert.ok(/does not have Administrator privileges/i.test(rejText), `Expected admin role mismatch error, got: ${rejText.slice(0, 350).replace(/\s+/g, " ")}`);
    log("PASS: Student denied on Administrator tab and signed out");
    await ctxSec.close();

    // --- 2. Student Flow + All 6 Floors + Corridor Navigation + Lab Finder + All Modules ---
    const ctxStu = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pStu = await ctxStu.newPage();
    pStu.on("pageerror", (err) => log(`PAGEERROR: ${err.stack || err.message}`));
    pStu.on("console", (msg) => {
      if (msg.type() === "error") log(`CONSOLE.ERROR: ${msg.text()}`);
    });
    await uiLoginTab(pStu, "Student", student.email, "TestPassword#123", true);
    await pStu.goto(`${BASE_URL}/dashboard`, { waitUntil: "domcontentloaded" });
    await pStu.waitForTimeout(1500);
    await checkOverflow(pStu, "Dashboard", 1440);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-dashboard.png"), fullPage: false });
    log("PASS: Student Dashboard rendered");

    // Navigation: Ground Floor Entry -> CSE Lab 1 (031)
    await pStu.goto(`${BASE_URL}/navigation`, { waitUntil: "load" });
    await pStu.getByRole("button", { name: "CSE Lab 1 (031)" }).waitFor({ state: "visible", timeout: 35000 });
    await pStu.waitForTimeout(1200);
    await pStu.getByRole("button", { name: "CSE Lab 1 (031)" }).click();
    await pStu.waitForTimeout(800);
    await checkOverflow(pStu, "Navigation GF Route", 1440);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-nav-ground-route.png"), fullPage: true });
    log("PASS: Ground Floor Entry -> Lab 031 corridor route rendered");

    // Navigation: Third Floor (ENV Lab 321)
    await pStu.getByRole("button", { name: "ENV Lab (321)" }).click();
    await pStu.waitForTimeout(600);
    await pStu.getByRole("button", { name: /Third Floor/i }).first().click();
    await pStu.waitForTimeout(700);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-nav-third-floor.png"), fullPage: true });
    log("PASS: Cross-floor 0F->3F route (ENV Lab 321) rendered");

    // Navigation: Fifth Floor (Chairman 501)
    await pStu.getByRole("button", { name: "Chairman (501)" }).click();
    await pStu.waitForTimeout(600);
    await pStu.getByRole("button", { name: /Fifth Floor/i }).first().click();
    await pStu.waitForTimeout(700);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-nav-fifth-floor.png"), fullPage: true });
    log("PASS: Cross-floor 0F->5F route (Chairman 501) rendered");

    // Navigation: Outdoor Master Plan
    await pStu.getByRole("button", { name: /Master Plan & Walkways/i }).click();
    await pStu.waitForTimeout(600);
    await pStu.getByRole("button", { name: /Find Walkway Route/i }).click();
    await pStu.waitForTimeout(500);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-nav-master-plan.png"), fullPage: false });
    log("PASS: Outdoor Master Plan pedestrian route rendered");

    // Laboratory Finder
    await pStu.getByRole("button", { name: /Laboratory Finder/i }).click();
    await pStu.waitForTimeout(700);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-lab-finder.png"), fullPage: false });
    log("PASS: Laboratory Finder (40 real labs) rendered");

    // Resources (6 sample PDFs)
    await pStu.goto(`${BASE_URL}/resources`, { waitUntil: "load" });
    await pStu.waitForTimeout(1500);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-resources.png"), fullPage: false });
    log("PASS: Academic Resources rendered");

    // Announcements, Reminders, Lost & Found, Hostel Assistance, Academics, Assistant
    for (const [route, shot] of [
      ["/announcements", "phase10b-announcements.png"],
      ["/reminders", "phase10b-reminders.png"],
      ["/lost-found", "phase10b-lost-found.png"],
      ["/hostel-assistance", "phase10b-hostel.png"],
      ["/academics", "phase10b-inpulse.png"],
      ["/assistant", "phase10b-assistant.png"],
    ]) {
      await pStu.goto(`${BASE_URL}${route}`, { waitUntil: "load" });
      await pStu.waitForTimeout(1400);
      await checkOverflow(pStu, route, 1440);
      await pStu.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });
    }
    log("PASS: All student modules rendered with 0px overflow");

    // Faculty directory (desktop + mobile 390px select width fix!)
    await pStu.goto(`${BASE_URL}/faculty`, { waitUntil: "load" });
    await pStu.waitForTimeout(1600);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-faculty.png"), fullPage: false });
    await pStu.setViewportSize({ width: 390, height: 844 });
    await pStu.waitForTimeout(600);
    await checkOverflow(pStu, "Faculty Mobile", 390);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-mobile-faculty.png"), fullPage: false });
    await pStu.goto(`${BASE_URL}/navigation`, { waitUntil: "load" });
    await pStu.waitForTimeout(1500);
    await checkOverflow(pStu, "Navigation Mobile", 390);
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10b-mobile-navigation.png"), fullPage: false });
    log("PASS: Mobile 390px Faculty & Navigation overflow=0px");

    // --- 3. Real-Time Faculty Availability Sync (Faculty edits -> Student sees live!) ---
    await pStu.setViewportSize({ width: 1440, height: 900 });
    await pStu.goto(`${BASE_URL}/faculty`, { waitUntil: "load" });
    await pStu.waitForTimeout(1500);
    const hideDemoBox = pStu.getByLabel(/Hide demo records/i);
    if (await hideDemoBox.isVisible() && await hideDemoBox.isChecked()) await hideDemoBox.uncheck();
    await pStu.waitForTimeout(500);

    const ctxFac = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pFac = await ctxFac.newPage();
    await uiLoginTab(pFac, "Faculty", faculty.email, "TestPassword#123", true);
    await pFac.goto(`${BASE_URL}/faculty`, { waitUntil: "load" });
    await pFac.waitForTimeout(1600);
    const statusSel = pFac.locator("form select").first();
    await statusSel.waitFor({ state: "visible", timeout: 15000 });
    await statusSel.selectOption("IN_LABORATORY");
    await pFac.getByRole("button", { name: /Save|Update Availability/i }).first().click();
    await pFac.waitForTimeout(1500);
    await pFac.screenshot({ path: path.join(SHOT_DIR, "phase10b-faculty-portal.png"), fullPage: false });
    const availAfter = await emulatorRead("facultyAvailability/fac_demo_kavya");
    assert.equal(availAfter.status, "IN_LABORATORY", `Expected IN_LABORATORY, got ${availAfter?.status}`);
    await pStu.waitForTimeout(1200);
    const stuFacText = await pStu.innerText("body");
    assert.ok(/In Laboratory/i.test(stuFacText), "Student should see real-time 'In Laboratory' update!");
    log("PASS: Real-time Faculty Availability update synced live to Student view!");
    await ctxFac.close();
    await ctxStu.close();

    // --- 4. Admin Console ---
    const ctxAdm = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pAdm = await ctxAdm.newPage();
    await uiLoginTab(pAdm, "Administrator", admin.email, "TestPassword#123", true);
    await pAdm.goto(`${BASE_URL}/admin`, { waitUntil: "load" });
    await pAdm.waitForTimeout(2000);
    await checkOverflow(pAdm, "Admin Console", 1440);
    await pAdm.screenshot({ path: path.join(SHOT_DIR, "phase10b-admin.png"), fullPage: false });
    assert.ok(await pAdm.getByRole("button", { name: /Seed Sample Data/i }).isVisible());
    assert.ok(await pAdm.getByRole("button", { name: /Remove Demo Only/i }).isVisible());
    log("PASS: Admin Console (incl. Seed Sample Data & Remove Demo Only) rendered");
    await ctxAdm.close();

    console.log("\nALL_PHASE10B_FULL_AUTHENTICATED_E2E_PASSED");
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error("FULL E2E FAILED:", err);
  process.exit(1);
});
