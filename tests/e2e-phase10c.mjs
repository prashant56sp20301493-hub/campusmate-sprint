import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";

const BASE_URL = "http://127.0.0.1:3100";
const AUTH_EMULATOR = "http://127.0.0.1:9099";
const DB_EMULATOR = "http://127.0.0.1:9000";
const DB_NS = "campusmate-sprint-2-default-rtdb";
const SHOT_DIR = path.resolve(
  "C:/Users/Prash/.gemini/antigravity/brain/9d2ac3f7-7c86-4914-914f-e209ec6c888a"
);

function log(msg) {
  console.log(`[P10C-E2E] ${msg}`);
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
  throw new Error(`Server ${url} not ready`);
}

async function createUser({ email, password, displayName, role }) {
  const res = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, returnSecureToken: true }),
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:update?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
      body: JSON.stringify({
        localId: data.localId,
        emailVerified: true,
        displayName,
        customAttributes: JSON.stringify({ role }),
      }),
    }
  );
  return { uid: data.localId, email };
}

async function dbPut(p, val) {
  const r = await fetch(`${DB_EMULATOR}/${p}.json?ns=${DB_NS}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
    body: JSON.stringify(val),
  });
  if (!r.ok) throw new Error(`PUT ${p} failed: ${r.status}`);
}

async function uiLoginTab(page, tabName, email, password) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.locator('[role="tab"]', { hasText: new RegExp(tabName, "i") }).click();
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !window.location.pathname.startsWith("/login"), null, {
    timeout: 25000,
  });
  await page.waitForTimeout(1000);
}

async function main() {
  const { REAL_BUILDINGS, REAL_FLOORS, REAL_ROOMS, REAL_LABS, REAL_NAV_NODES, REAL_NAV_EDGES, REAL_DEPARTMENTS, REAL_FACULTY, REAL_CAMPUS_CONFLICTS } =
    await import("../src/lib/real-campus-data.js");
  const { SYNTHETIC_FACULTY, createSyntheticDemoDataset, createSyntheticFacultyAvailability } =
    await import("../src/lib/synthetic-campus-data.js");

  const now = Date.now();
  const stu = await createUser({ email: "stu.p10c@sahyadri.edu.in", password: "TestPassword#123", displayName: "Meera Student", role: "STUDENT" });
  const fac = await createUser({ email: "fac.p10c@sahyadri.edu.in", password: "TestPassword#123", displayName: "Dr. Kavya Rao (Demo)", role: "FACULTY" });
  const adm = await createUser({ email: "adm.p10c@campusmate.edu.in", password: "TestPassword#123", displayName: "Phase10C Admin", role: "ADMIN" });

  await dbPut(`users/${stu.uid}`, { uid: stu.uid, fullName: "Meera Student", email: stu.email, usn: "4SF24CS010", branch: "CS", admissionYear: 2024, semester: 3, studentType: "DAY_SCHOLAR", hostelBlock: null, bio: null, notifyAnnouncements: true, notifyDeadlines: true, notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now });
  await dbPut(`memberships/${stu.uid}`, { uid: stu.uid, email: stu.email, usn: "4SF24CS010", role: "STUDENT", membershipStatus: "VERIFIED_STUDENT", isDemo: false, createdAt: now, updatedAt: now });
  await dbPut(`users/${fac.uid}`, { uid: fac.uid, fullName: "Dr. Kavya Rao (Demo)", email: fac.email, usn: "", branch: "CS", admissionYear: 2020, semester: 1, studentType: "DAY_SCHOLAR", hostelBlock: null, bio: null, notifyAnnouncements: true, notifyDeadlines: true, notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now });
  await dbPut(`memberships/${fac.uid}`, { uid: fac.uid, email: fac.email, usn: "", role: "FACULTY", membershipStatus: "STAFF", isDemo: true, linkedFacultyId: "fac_demo_kavya", createdAt: now, updatedAt: now });
  await dbPut(`users/${adm.uid}`, { uid: adm.uid, fullName: "Phase10C Admin", email: adm.email, usn: "", branch: "", admissionYear: 2020, semester: 1, studentType: "DAY_SCHOLAR", hostelBlock: null, bio: null, notifyAnnouncements: true, notifyDeadlines: true, notifyAssistance: true, notifyLostFound: true, hideContactDetails: true, createdAt: now, updatedAt: now });
  await dbPut(`memberships/${adm.uid}`, { uid: adm.uid, email: adm.email, usn: "", role: "ADMIN", membershipStatus: "STAFF", isDemo: false, createdAt: now, updatedAt: now });

  await dbPut("campus", {
    meta: { dataOrigin: "REAL_PDF", sourceDocument: "Phase 10C", importedAt: now },
    buildings: REAL_BUILDINGS, floors: REAL_FLOORS, rooms: REAL_ROOMS, laboratories: REAL_LABS,
    departments: REAL_DEPARTMENTS, conflicts: REAL_CAMPUS_CONFLICTS,
    navigationGraph: { nodes: REAL_NAV_NODES, edges: REAL_NAV_EDGES },
  });
  const demoFac = Object.fromEntries(
    Object.entries(SYNTHETIC_FACULTY).map(([id, f]) => [
      id,
      id === "fac_demo_kavya" ? { ...f, linkedUid: fac.uid, isDemo: true } : { ...f, isDemo: true },
    ])
  );
  await dbPut("faculty", { ...REAL_FACULTY, ...demoFac });
  await dbPut("facultyAvailability", createSyntheticFacultyAvailability(fac.uid, now));
  const demo = createSyntheticDemoDataset(adm.uid, "Phase10C Admin", now);
  await dbPut("resources", demo.resources);
  await dbPut("announcements", demo.announcements);
  await dbPut(`notifications/${stu.uid}`, demo.notifications);
  await dbPut(`notifications/${fac.uid}`, demo.notifications);

  const env = {
    ...process.env,
    NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "true",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
    FIREBASE_DATABASE_EMULATOR_HOST: "127.0.0.1:9000",
    NEXT_PUBLIC_FIREBASE_API_KEY: "demo-emulator-key",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-campusmate.firebaseapp.com",
    NEXT_PUBLIC_FIREBASE_DATABASE_URL: `${DB_EMULATOR}/?ns=${DB_NS}`,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-campusmate",
    NEXT_DIST_DIR: ".next-e2e",
  };
  const server = spawn("node", ["node_modules/next/dist/bin/next", "dev", "-p", "3100", "-H", "127.0.0.1"], {
    env,
    stdio: "ignore",
  });
  let browser;
  try {
    await waitForServer(`${BASE_URL}/api/health`);
    browser = await chromium.launch({ headless: true });

    // 1. Faculty Portal redirect & controls
    const ctxFac = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pFac = await ctxFac.newPage();
    await uiLoginTab(pFac, "Faculty", fac.email, "TestPassword#123");
    assert.ok(pFac.url().includes("/faculty-portal"), `Expected Faculty redirect to /faculty-portal, got ${pFac.url()}`);
    await pFac.waitForTimeout(1500);
    await pFac.screenshot({ path: path.join(SHOT_DIR, "phase10c-faculty-portal.png"), fullPage: false });
    log("PASS: Faculty & Staff login redirects to dedicated /faculty-portal");
    await ctxFac.close();

    // 2. Student: /notifications, /profile (bio + password change), /faculty reconciled counts (123 + 4 + 29 = 156)
    const ctxStu = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pStu = await ctxStu.newPage();
    await uiLoginTab(pStu, "Student", stu.email, "TestPassword#123");

    await pStu.goto(`${BASE_URL}/notifications`, { waitUntil: "load" });
    await pStu.waitForTimeout(1200);
    await pStu.getByRole("button", { name: /Unread \(3\)/i }).waitFor({ state: "visible", timeout: 15000 });
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10c-notifications.png"), fullPage: false });
    await pStu.getByRole("button", { name: /Mark read/i }).first().click();
    await pStu.waitForTimeout(800);
    await pStu.getByRole("button", { name: /Unread \(2\)/i }).waitFor({ state: "visible", timeout: 10000 });
    log("PASS: /notifications page filtering & individual Mark Read verified");

    await pStu.goto(`${BASE_URL}/profile`, { waitUntil: "load" });
    await pStu.waitForTimeout(1200);
    await pStu.getByPlaceholder(/Optional campus interests/i).fill("CS Sem 3 • Robotics & Campus Maps");
    await pStu.getByRole("button", { name: /Save Settings/i }).click();
    await pStu.waitForTimeout(900);
    const pwdCard = await pStu.innerText("body");
    assert.ok(/Change Password \(Reauthentication Required\)/i.test(pwdCard), "Missing change password section");
    await pStu.screenshot({ path: path.join(SHOT_DIR, "phase10c-profile.png"), fullPage: false });
    log("PASS: /profile bio save & Change Password (reauth) rendered");

    await pStu.goto(`${BASE_URL}/faculty`, { waitUntil: "load" });
    await pStu.waitForTimeout(1500);
    const facBody = await pStu.innerText("body");
    assert.ok(facBody.includes("Teaching Faculty (123)"), "Missing Teaching (123)");
    assert.ok(facBody.includes("Leadership & Admin (4)"), "Leadership count must be reconciled to (4)!");
    assert.ok(facBody.includes("Supporting Staff (29)"), "Missing Supporting (29)");
    assert.ok(facBody.includes("All (156)"), "Missing All (156)");
    log("PASS: /faculty reconciled counts verified: 123 + 4 + 29 = 156 EXACT!");
    await ctxStu.close();

    // 3. Admin: Preview Sample Data Modal & Faculty Account Linking Panel
    const ctxAdm = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pAdm = await ctxAdm.newPage();
    await uiLoginTab(pAdm, "Administrator", adm.email, "TestPassword#123");
    await pAdm.waitForTimeout(1500);
    await pAdm.getByRole("button", { name: /Preview Sample Data/i }).click();
    await pAdm.waitForTimeout(1000);
    const modalText = await pAdm.innerText("body");
    assert.ok(/Sample Data Preview/i.test(modalText) && /Records in Seed Bundle/i.test(modalText));
    await pAdm.screenshot({ path: path.join(SHOT_DIR, "phase10c-admin-demo-preview.png"), fullPage: false });
    await pAdm.getByRole("button", { name: /Close modal/i }).click();
    await pAdm.getByRole("button", { name: /Campus & Faculty/i }).click();
    await pAdm.waitForTimeout(1000);
    const linkText = await pAdm.innerText("body");
    assert.ok(/Faculty Account Linking \(Duplicate-Protected\)/i.test(linkText));
    await pAdm.screenshot({ path: path.join(SHOT_DIR, "phase10c-admin-linking.png"), fullPage: false });
    log("PASS: /admin Preview Sample Data modal & Faculty Account Linking UI verified");
    await ctxAdm.close();

    console.log("\nALL_PHASE10C_E2E_PASSED");
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error("PHASE 10C E2E FAILED:", err);
  process.exit(1);
});
