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
const SHOT_DIR =
  process.env.PHASE10_SHOT_DIR ||
  path.resolve(
    "C:/Users/Prash/.gemini/antigravity/brain/9d2ac3f7-7c86-4914-914f-e209ec6c888a"
  );

function log(msg) {
  console.log(`[P10-E2E] ${msg}`);
}

async function waitForServer(url, timeoutMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server at ${url} did not respond within ${timeoutMs}ms`);
}

async function emulatorCreateUser({ email, password, displayName }) {
  const signUpRes = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, returnSecureToken: true }),
    }
  );
  const data = await signUpRes.json();
  if (!signUpRes.ok) throw new Error(`Auth signup failed: ${JSON.stringify(data)}`);
  await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:update?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
      body: JSON.stringify({ localId: data.localId, emailVerified: true, displayName }),
    }
  );
  return { uid: data.localId, email };
}

async function emulatorWrite(rtdbPath, value) {
  const res = await fetch(`${DB_EMULATOR}/${rtdbPath}.json?ns=${DB_NS}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error(`RTDB write failed at ${rtdbPath}: ${res.status}`);
}

async function emulatorRead(rtdbPath) {
  const res = await fetch(`${DB_EMULATOR}/${rtdbPath}.json?ns=${DB_NS}`, {
    headers: { Authorization: "Bearer owner" },
  });
  return res.json();
}

async function uiLogin(page, email, password) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  const btn = page.getByRole("button", { name: /^Sign In$/i });
  await btn.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForFunction(
    (el) => Boolean(el) && !el.hasAttribute("disabled"),
    await btn.elementHandle(),
    { timeout: 15000 }
  );
  await btn.click();
  await page.waitForFunction(() => !window.location.pathname.startsWith("/login"), null, {
    timeout: 25000,
  });
}

async function run() {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  fs.rmSync(E2E_DIST_DIR, { recursive: true, force: true });

  const server = spawn("npx.cmd", ["next", "dev", "-p", "3100"], {
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PORT: "3100",
      NEXT_DIST_DIR: E2E_DIST_DIR,
      NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "true",
      FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
      FIREBASE_DATABASE_EMULATOR_HOST: "127.0.0.1:9000",
    },
  });

  let browser;
  const overflowIssues = [];

  try {
    await waitForServer(`${BASE_URL}/api/health`);
    log("Isolated Next.js dev server (.next-e2e) ready");

    const now = Date.now();
    const admin = await emulatorCreateUser({
      email: "admin.real@campusmate.local",
      password: "AdminReal!2026",
      displayName: "Campus Admin",
    });
    const student = await emulatorCreateUser({
      email: "student.real@sahyadri.edu.in",
      password: "StudentReal!2026",
      displayName: "Verified Student",
    });

    await emulatorWrite(`users/${admin.uid}`, {
      uid: admin.uid,
      email: admin.email,
      fullName: "Campus Admin",
      usn: "ADMIN001",
      branch: "CS",
      admissionYear: 2024,
      semester: 1,
      studentType: "DAY_SCHOLAR",
      notifyAnnouncements: true,
      notifyDeadlines: true,
      notifyLostFound: true,
      notifyAssistance: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorWrite(`memberships/${admin.uid}`, {
      uid: admin.uid,
      email: admin.email,
      usn: "ADMIN001",
      role: "ADMIN",
      membershipStatus: "STAFF",
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorWrite(`users/${student.uid}`, {
      uid: student.uid,
      email: student.email,
      fullName: "Verified Student",
      usn: "4SF25CS160",
      branch: "CS",
      admissionYear: 2025,
      semester: 3,
      studentType: "DAY_SCHOLAR",
      notifyAnnouncements: true,
      notifyDeadlines: true,
      notifyLostFound: true,
      notifyAssistance: true,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorWrite(`memberships/${student.uid}`, {
      uid: student.uid,
      email: student.email,
      usn: "4SF25CS160",
      role: "STUDENT",
      membershipStatus: "VERIFIED_STUDENT",
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorWrite(`reminders/${student.uid}/keep_me_rem`, {
      id: "keep_me_rem",
      uid: student.uid,
      title: "Preserve Me Across Campus Import",
      subject: "BCS304",
      category: "ASSIGNMENT",
      priority: "HIGH",
      dueDate: new Date(now + 86400000).toISOString(),
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    });

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // 1. Admin Dry-Run, 2x Idempotent Import, Conflicts & Rollback
    await uiLogin(page, admin.email, "AdminReal!2026");
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Seed Synthetic Demo Data/i }).click();
    await page.waitForSelector("text=/Idempotent synthetic Sprint 2.0/i", { timeout: 15000 });
    await page.getByRole("button", { name: /Campus & Faculty/i }).click();
    await page.getByRole("button", { name: /Dry-Run Preview/i }).click();
    await page.waitForSelector("text=/17.*Buildings/i", { timeout: 10000 });
    await page.waitForSelector("text=/98.*Rooms/i", { timeout: 10000 });
    await page.waitForSelector("text=/40.*Labs/i", { timeout: 10000 });
    log("PASS: Admin Dry-Run Preview displayed exact counts");

    await page.getByRole("button", { name: /Import Real Dataset/i }).click();
    await page.waitForSelector("text=/Real Sahyadri dataset imported/i", { timeout: 20000 });
    const count1 = Object.keys((await emulatorRead("campus/rooms")) || {}).length;
    const fac1 = Object.keys((await emulatorRead("faculty")) || {}).length;
    assert.equal(count1, 98);

    await page.getByRole("button", { name: /Import Real Dataset/i }).click();
    await page.waitForSelector("text=/Real Sahyadri dataset imported/i", { timeout: 20000 });
    const count2 = Object.keys((await emulatorRead("campus/rooms")) || {}).length;
    const fac2 = Object.keys((await emulatorRead("faculty")) || {}).length;
    assert.equal(count1, count2);
    assert.equal(fac1, fac2);

    const preservedRem = await emulatorRead(`reminders/${student.uid}/keep_me_rem`);
    assert.equal(preservedRem?.title, "Preserve Me Across Campus Import");
    log(`PASS: Idempotent import verified (${count2} rooms, ${fac2} faculty/demo, reminder preserved)`);

    await page.waitForSelector("text=Room 502 Conflicting Labels", { timeout: 10000 });
    await page.waitForSelector("text=Room 505 / Basic Electrical Engineering Lab Conflict", { timeout: 10000 });
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-admin-conflicts.png"), fullPage: false });

    await page.getByRole("button", { name: /Rollback/i }).click();
    await page.waitForSelector("text=/Rolled back real Sahyadri campus import/i", { timeout: 15000 });
    const rolledRooms = Object.keys((await emulatorRead("campus/rooms")) || {}).length;
    assert.ok(rolledRooms < 20);
    await page.getByRole("button", { name: /Import Real Dataset/i }).click();
    await page.waitForSelector("text=/Real Sahyadri dataset imported/i", { timeout: 20000 });
    log("PASS: Rollback and re-import verified");

    // 2. Navigation Master Plan, Floor Plans (Ground, First, Second, Fifth) & Third/Fourth list-only
    await page.goto(`${BASE_URL}/navigation?tab=MASTER`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Sahyadri Campus Master Plan", { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-master-plan.png"), fullPage: false });

    for (const flLabel of ["Ground Floor", "First Floor", "Second Floor", "Fifth Floor"]) {
      await page.goto(`${BASE_URL}/navigation`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: flLabel, exact: true }).click();
      await page.waitForSelector(`text=${flLabel} — Main Building`, { timeout: 10000 });
    }
    log("PASS: All 4 real indoor floor plan photos (Ground, 1st, 2nd, 5th) load cleanly");

    await page.goto(`${BASE_URL}/navigation?room=213`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Engineering Physics Laboratory/i", { timeout: 15000 });
    await page.waitForSelector("text=/Route Ready/i", { timeout: 10000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-floor-plan.png"), fullPage: false });

    await page.getByRole("button", { name: /Third Floor.*List only/i }).click();
    await page.waitForSelector("text=Third Floor Plan Photo Not Included in PDF", { timeout: 10000 });
    await page.getByRole("button", { name: /Fourth Floor.*List only/i }).click();
    await page.waitForSelector("text=Fourth Floor Plan Photo Not Included in PDF", { timeout: 10000 });
    log("PASS: Third & Fourth floors honestly show list-only mode without fabricated maps");

    // 3. Laboratory Finder real rooms + Get Directions link
    await page.goto(`${BASE_URL}/navigation?tab=LABS`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Basic Electrical Engineering Lab/i", { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-lab-finder.png"), fullPage: false });

    const navSearch = page.getByPlaceholder("Search room (039, 119, 213, 215, 227) or lab (PHY, ISE, BEE)...");
    for (const realRoom of ["033", "215", "502", "401A"]) {
      await navSearch.fill(realRoom);
      await page.waitForSelector(`text=(Room ${realRoom})`, { timeout: 10000 });
    }
    await navSearch.fill("215");
    await page.getByRole("button", { name: /Get Directions/i }).first().click();
    await page.waitForSelector("text=/Room 215 — Engineering Chemistry Laboratory/i", { timeout: 10000 });
    await page.waitForSelector("text=/Route Ready/i", { timeout: 10000 });
    log("PASS: Laboratory Finder real room search (033, 215, 502, 401A) & Get Directions verified");

    // 4. Faculty Directory across ALL departments + Find Department link
    await page.goto(`${BASE_URL}/faculty`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Dr\\. Mustafa Basthikodi/i", { timeout: 15000 });
    await page.waitForSelector("text=Status not updated", { timeout: 10000 });
    // Ensure Admin availability banner is hidden when real faculty exist without linkedUid
    assert.equal(await page.locator("text=Faculty Availability Controls").count(), 0);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-faculty-directory.png"), fullPage: false });

    const deptSelect = page.getByLabel("Filter by department");
    await page.getByRole("button", { name: /^All \(/i }).click();
    for (const code of ["ADMIN", "AIML", "CE", "CHEM", "CSE", "ECE", "ISE", "MATH", "MBA", "ME", "PHY"]) {
      await deptSelect.selectOption(code);
      await page.waitForTimeout(120);
      const count = await page.locator("article").count();
      assert.ok(count >= 1, `Expected >=1 faculty record for department ${code}, got ${count}`);
    }
    await deptSelect.selectOption("ISE");
    await page.getByRole("link", { name: /Find Department \(Room 227\)/i }).first().click();
    await page.waitForURL("**/navigation?room=227", { timeout: 10000 });
    await page.waitForSelector("text=/Room 227 — Department of Information Science/i", { timeout: 15000 });
    log("PASS: All 11 faculty departments verified & Find Department link navigated to Room 227");

    // 5. AI Assistant desktop screenshot (mocked real-campus answer)
    await page.route("**/api/assistant", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            configured: true,
            model: "gemini-3.5-flash-lite",
            authorized: true,
            readOnly: true,
            rateLimit: { limitPerMinute: 8, limitPerDay: 40, remainingMinute: 8, remainingDay: 40 },
          }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          reply:
            "The **Centre of Excellence — Cyber Security** is listed at **Room 406** (Fourth Floor) on the CSE/ISE/Institute boards (p.16, 17, 37).\n\n- **Source Conflict:** The VGST Digital Forensics & Cyber Security plaque photo (p.42–43) appears beside **Room 401A**.\n- **Note:** No Fourth Floor plan photograph is included in `college map.pdf`, so indoor routing is unavailable.",
          sources: [
            { label: "Campus & Lab Finder", href: "/navigation", external: false },
            { label: "Laboratory Finder", href: "/navigation?tab=LABS", external: false },
          ],
          followUps: ["Where is the Physics Lab?", "Where is the ISE Department?"],
          grounded: true,
          model: "gemini-3.5-flash-lite",
          redactedPiiTypes: [],
          remainingRequests: { minute: 7, day: 39 },
          timestamp: new Date().toISOString(),
        }),
      });
    });
    await page.goto(`${BASE_URL}/assistant`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Cyber Security Centre of Excellence/i }).click();
    await page.waitForSelector("text=Room 401A", { timeout: 10000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-assistant.png"), fullPage: false });

    // 6. Mobile (390px) screenshots + tablet (768px) overflow checks
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/navigation?room=213`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Second Floor — Main Building", { timeout: 15000 });
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-mobile-navigation.png"), fullPage: false });

    await page.goto(`${BASE_URL}/navigation?tab=LABS`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=CSE Computer Lab - 1", { timeout: 15000 });
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-mobile-labs.png"), fullPage: false });

    await page.goto(`${BASE_URL}/faculty`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Dr\\. Mustafa Basthikodi/i", { timeout: 15000 });
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-mobile-faculty.png"), fullPage: false });

    await page.goto(`${BASE_URL}/assistant`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Physics Lab/i }).click();
    await page.waitForSelector("text=Room 401A", { timeout: 10000 });
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10-mobile-assistant.png"), fullPage: false });
    await page.unroute("**/api/assistant");

    for (const vp of [
      { name: "desktop-1440", width: 1440, height: 900 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "mobile-390", width: 390, height: 844 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/navigation?tab=MASTER", "/navigation?tab=LABS", "/faculty", "/assistant", "/admin"]) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(200);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        if (overflow > 2) {
          overflowIssues.push({ viewport: vp.name, route, overflowPx: overflow });
        }
      }
    }

    assert.equal(overflowIssues.length, 0, `Overflow detected: ${JSON.stringify(overflowIssues)}`);
    log("PASS: Desktop & Mobile screenshots captured + 0px horizontal overflow verified");
    console.log("PHASE10_E2E_SUMMARY:", JSON.stringify({ status: "PASSED", overflowIssues }));
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server.pid) {
      try {
        execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: "ignore" });
      } catch {
        server.kill("SIGKILL");
      }
    }
    fs.rmSync(E2E_DIST_DIR, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error("PHASE10_E2E_FAILED:", err);
  process.exit(1);
});
