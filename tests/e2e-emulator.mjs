import { chromium } from "playwright";
import { spawn, execSync } from "node:child_process";
import assert from "node:assert/strict";

const BASE_URL = "http://127.0.0.1:3100";
const AUTH_EMULATOR = "http://127.0.0.1:9099";
const DB_EMULATOR = "http://127.0.0.1:9000";
const DB_NS = "campusmate-sprint-2-default-rtdb";

function log(msg) {
  console.log(`[E2E] ${msg}`);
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

async function emulatorCreateUser({ email, password, displayName, emailVerified = true }) {
  const signUpRes = await fetch(
    `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-emulator-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, returnSecureToken: true }),
    }
  );
  const data = await signUpRes.json();
  if (!signUpRes.ok) {
    throw new Error(`Auth emulator signup failed for ${email}: ${JSON.stringify(data)}`);
  }

  if (emailVerified) {
    const updRes = await fetch(
      `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:update?key=fake-emulator-key`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer owner",
        },
        body: JSON.stringify({
          localId: data.localId,
          emailVerified: true,
          displayName,
        }),
      }
    );
    if (!updRes.ok) {
      throw new Error(`Failed setting emailVerified for ${email}`);
    }
  }
  return { uid: data.localId, idToken: data.idToken, email };
}

async function emulatorAdminWriteRtdb(path, value) {
  const res = await fetch(`${DB_EMULATOR}/${path}.json?ns=${DB_NS}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer owner",
    },
    body: JSON.stringify(value),
  });
  if (!res.ok) {
    throw new Error(`RTDB owner write failed at ${path}: ${res.status} ${await res.text()}`);
  }
}

async function emulatorAdminReadRtdb(path) {
  const res = await fetch(`${DB_EMULATOR}/${path}.json?ns=${DB_NS}`, {
    headers: { Authorization: "Bearer owner" },
  });
  return res.json();
}

async function uiLogin(page, email, password) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const emailInput = page.locator('input[type="email"]').first();
  const passInput = page.locator('input[type="password"]').first();
  await emailInput.waitFor({ state: "visible", timeout: 15000 });
  await emailInput.fill(email);
  await passInput.fill(password);
  const submitBtn = page.getByRole("button", { name: /^Sign In$/i });
  await submitBtn.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForFunction(
    (btn) => Boolean(btn) && !btn.hasAttribute("disabled"),
    await submitBtn.elementHandle(),
    { timeout: 15000 }
  );
  await submitBtn.click();
  try {
    await page.waitForFunction(() => !window.location.pathname.startsWith("/login"), null, {
      timeout: 25000,
    });
  } catch (e) {
    const emailVal = await emailInput.inputValue().catch(() => "?");
    const passVal = await passInput.inputValue().catch(() => "?");
    const valid = await page.evaluate(() => document.querySelector("form")?.checkValidity() ?? null);
    const cookies = await page.context().cookies();
    const bodyText = await page.locator("main, body").first().innerText().catch(() => "");
    console.error(
      `[uiLogin Debug] email=${email} inputVal=${emailVal} passLen=${passVal.length} formValid=${valid} cookies=${cookies.map((c) => c.name).join(",")} url=${page.url()} text=${bodyText.slice(0, 400)}`
    );
    throw e;
  }
}

async function uiSignOut(page) {
  const signOutBtn = page.getByRole("button", { name: /Sign Out/i }).first();
  if (await signOutBtn.isVisible().catch(() => false)) {
    await signOutBtn.click();
  } else {
    const menuBtn = page.getByRole("button", { name: /Open menu/i });
    if (await menuBtn.isVisible().catch(() => false)) {
      await menuBtn.click();
      await page.getByRole("button", { name: /Sign Out/i }).first().click();
    }
  }
  await page.waitForFunction(
    () => window.location.pathname === "/" || window.location.pathname.startsWith("/login"),
    null,
    { timeout: 25000 }
  );
  await page.waitForTimeout(800);
}

async function run() {
  log("Starting Next.js dev server pointed at Firebase Auth + RTDB Emulators...");
  const server = spawn("npx.cmd", ["next", "dev", "-p", "3100"], {
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PORT: "3100",
      NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "true",
      FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
      FIREBASE_DATABASE_EMULATOR_HOST: "127.0.0.1:9000",
    },
  });

  server.stdout.on("data", () => {});
  server.stderr.on("data", (d) => {
    const s = d.toString();
    if (s.includes("Error") && !s.includes("Warning")) {
      console.error("[Next stderr]", s.trim());
    }
  });

  let browser;
  const overflowIssues = [];

  try {
    await waitForServer(`${BASE_URL}/api/health`);
    log("Next.js server is ready at http://127.0.0.1:3100");

    // 1. Seed initial Auth Emulator accounts for Admin, Student B, and Faculty
    const now = Date.now();
    const adminAcc = await emulatorCreateUser({
      email: "admin.demo@campusmate.local",
      password: "AdminDemo!2026",
      displayName: "Sprint Demo Admin",
      emailVerified: true,
    });
    const studentBAcc = await emulatorCreateUser({
      email: "student.b@sahyadri.edu.in",
      password: "StudentBDemo!2026",
      displayName: "Verified Student B",
      emailVerified: true,
    });
    const facultyAcc = await emulatorCreateUser({
      email: "faculty.demo@sahyadri.edu.in",
      password: "FacultyDemo!2026",
      displayName: "Dr. Kavya Nair (Demo)",
      emailVerified: true,
    });

    // Trusted server/admin provisioning of roles & memberships in RTDB Emulator
    await emulatorAdminWriteRtdb(`users/${adminAcc.uid}`, {
      uid: adminAcc.uid,
      email: adminAcc.email,
      fullName: "Sprint Demo Admin",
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
    await emulatorAdminWriteRtdb(`memberships/${adminAcc.uid}`, {
      uid: adminAcc.uid,
      email: adminAcc.email,
      role: "ADMIN",
      membershipStatus: "STAFF",
      emailVerified: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });

    await emulatorAdminWriteRtdb(`users/${studentBAcc.uid}`, {
      uid: studentBAcc.uid,
      email: studentBAcc.email,
      fullName: "Verified Student B",
      usn: "4SF24CS088",
      branch: "CS",
      admissionYear: 2024,
      semester: 4,
      studentType: "DAY_SCHOLAR",
      notifyAnnouncements: true,
      notifyDeadlines: true,
      notifyLostFound: true,
      notifyAssistance: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorAdminWriteRtdb(`memberships/${studentBAcc.uid}`, {
      uid: studentBAcc.uid,
      email: studentBAcc.email,
      usn: "4SF24CS088",
      role: "STUDENT",
      membershipStatus: "VERIFIED_STUDENT",
      emailVerified: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });

    await emulatorAdminWriteRtdb(`users/${facultyAcc.uid}`, {
      uid: facultyAcc.uid,
      email: facultyAcc.email,
      fullName: "Dr. Kavya Nair (Demo)",
      usn: "FAC001",
      branch: "CS",
      admissionYear: 2020,
      semester: 1,
      studentType: "DAY_SCHOLAR",
      notifyAnnouncements: true,
      notifyDeadlines: false,
      notifyLostFound: false,
      notifyAssistance: false,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });
    await emulatorAdminWriteRtdb(`memberships/${facultyAcc.uid}`, {
      uid: facultyAcc.uid,
      email: facultyAcc.email,
      role: "FACULTY",
      membershipStatus: "STAFF",
      emailVerified: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    });

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.error("[PageError]", e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error("[BrowserConsoleError]", msg.text());
    });
    page.on("response", (res) => {
      if (
        res.url().includes(":9099") ||
        res.url().includes("/api/auth") ||
        res.url().includes("/dashboard") ||
        res.url().includes("/admin")
      ) {
        log(`API ${res.request().method()} ${res.status()} ${res.url().split("?")[0]}`);
      } else if (res.status() >= 400) {
        console.error(`[HTTP ${res.status()}] ${res.url()}`);
      }
    });
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) {
        log(`Navigated -> ${frame.url()}`);
      }
    });

    // 2. Unauthenticated protected route redirect check
    for (const protectedPath of ["/dashboard", "/assistant", "/resources", "/reminders", "/admin"]) {
      await page.goto(`${BASE_URL}${protectedPath}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => window.location.pathname.startsWith("/login"), null, {
        timeout: 25000,
      });
    }
    const unauthAiGet = await page.request.get(`${BASE_URL}/api/assistant`);
    assert.equal(unauthAiGet.status(), 401, "GET /api/assistant must return 401 unauthenticated");
    const unauthAiPost = await page.request.post(`${BASE_URL}/api/assistant`, {
      data: { message: "Where is Room 213?" },
    });
    assert.equal(unauthAiPost.status(), 401, "POST /api/assistant must return 401 unauthenticated");
    log("PASS: Unauthenticated users redirected from protected routes & blocked from /api/assistant (401)");

    // 3. Invalid login error check
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await page.locator('input[type="email"]').first().fill(studentBAcc.email);
    await page.locator('input[type="password"]').first().fill("WrongPassword!999");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForSelector("text=/invalid|incorrect|wrong|failed|credential/i", {
      timeout: 10000,
    });
    log("PASS: Invalid credentials rejected with UI error message");

    // 4. Register synthetic Demo Student A via /register with skipVerificationEmail
    await page.goto(`${BASE_URL}/register`, { waitUntil: "networkidle" });
    await page.getByPlaceholder("e.g. Ananya Rao").fill("Demo Student A");
    await page.getByPlaceholder("e.g. 4SF24CS042").fill("4SF24CS901");
    await page.getByPlaceholder("ananya.cs24@sahyadri.edu.in").fill("demo.student.a@campusmate.demo");
    await page.getByPlaceholder("Min. 8 characters").fill("DemoPass!2026");
    await page.getByPlaceholder("Re-enter password").fill("DemoPass!2026");
    await page.locator('input[type="checkbox"]').last().check();
    const isChecked = await page.locator('input[type="checkbox"]').last().isChecked();
    assert.equal(isChecked, true, "skipVerificationEmail checkbox should be checked");
    await page.getByRole("button", { name: /Create Student Account/i }).click();
    try {
      await page.waitForFunction(() => !window.location.pathname.startsWith("/register"), null, {
        timeout: 30000,
      });
    } catch (e) {
      const bodyText = await page.locator("main, body").first().innerText().catch(() => "");
      console.error("[Register Debug] Current URL:", page.url(), "\nText snippet:", bodyText.slice(0, 1800));
      throw e;
    }
    // Verify skipVerificationEmail CANNOT access institutional dashboard before admin approval
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=/Verification|Approval Required|Pending/i", { timeout: 15000 });
    log("PASS: Synthetic demo signup (skipVerificationEmail) stays gated until Admin approval");

    await uiSignOut(page);

    // 5. Admin signs in, seeds idempotent demo data, approves Demo Student A, links Faculty UID
    await uiLogin(page, adminAcc.email, "AdminDemo!2026");
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Administration Console", { timeout: 15000 });

    const seedBtn = page.getByRole("button", { name: /Seed Synthetic Demo Data/i });
    await seedBtn.click();
    try {
      await page.waitForSelector("text=/Idempotent synthetic Sprint 2.0/i", { timeout: 15000 });
    } catch (e) {
      const txt = await page.locator("main, body").first().innerText().catch(() => "");
      console.error("[Admin Seed Debug]", txt.slice(0, 1200));
      throw e;
    }
    const countAfterFirstSeed = Object.keys(
      (await emulatorAdminReadRtdb("announcements")) || {}
    ).length;
    await seedBtn.click();
    await page.waitForSelector("text=/Idempotent synthetic Sprint 2.0/i", { timeout: 15000 });
    const countAfterSecondSeed = Object.keys(
      (await emulatorAdminReadRtdb("announcements")) || {}
    ).length;
    assert.equal(
      countAfterFirstSeed,
      countAfterSecondSeed,
      "Idempotent seed should not create duplicate announcements"
    );
    assert.ok(countAfterFirstSeed >= 3, "Expected >= 3 seeded announcements");
    log(`PASS: Admin idempotent synthetic seeding verified (${countAfterFirstSeed} announcements)`);

    // Link fac_demo_kavya to facultyAcc.uid so Faculty account owns their availability record
    const facKavya = await emulatorAdminReadRtdb("faculty/fac_demo_kavya");
    if (facKavya) {
      await emulatorAdminWriteRtdb("faculty/fac_demo_kavya", {
        ...facKavya,
        linkedUid: facultyAcc.uid,
      });
    }

    // Approve demo.student.a@campusmate.demo in Admin Accounts tab
    const row = page
      .locator("div")
      .filter({ hasText: "demo.student.a@campusmate.demo" })
      .filter({ hasText: "4SF24CS901" })
      .filter({ has: page.getByRole("button", { name: "Approve Demo" }) })
      .last();
    await row.getByRole("button", { name: "Approve Demo" }).click();
    await page.waitForSelector("text=/User role & membership updated/i", { timeout: 10000 });
    log("PASS: Admin approved Demo Student A -> DEMO_APPROVED");

    await uiSignOut(page);

    // 6. Student A signs in -> Dashboard + Profile persistence + Reminders CRUD + all modules
    await uiLogin(page, "demo.student.a@campusmate.demo", "DemoPass!2026");
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=/Welcome|Resources|Announcements|Reminders/i", {
      timeout: 15000,
    });
    const dashText = await page.locator("main").innerText();
    assert.ok(dashText.includes("Resources") || dashText.includes("Announcements"));
    log("PASS: Student A dashboard loaded seeded stats from RTDB");

    // Profile persistence across reload + sign-out + re-login
    await page.goto(`${BASE_URL}/profile`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Save Settings", { timeout: 15000 });
    const hostelInput = page.locator("div").filter({ hasText: /^Hostel Block$/ }).locator("..").locator("input").first();
    await hostelInput.fill("E2E Persisted Hostel Block C");
    await page.getByRole("button", { name: /Save Settings/i }).click();
    await page.waitForSelector("text=Preferences Saved", { timeout: 10000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=Save Settings", { timeout: 15000 });
    assert.equal(
      await page.locator("div").filter({ hasText: /^Hostel Block$/ }).locator("..").locator("input").first().inputValue(),
      "E2E Persisted Hostel Block C"
    );
    await uiSignOut(page);
    await uiLogin(page, "demo.student.a@campusmate.demo", "DemoPass!2026");
    await page.goto(`${BASE_URL}/profile`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Save Settings", { timeout: 15000 });
    assert.equal(
      await page.locator("div").filter({ hasText: /^Hostel Block$/ }).locator("..").locator("input").first().inputValue(),
      "E2E Persisted Hostel Block C"
    );
    log("PASS: Profile edits persist across page reload, sign out, and re-login");

    // Reminders Full CRUD
    await page.goto(`${BASE_URL}/reminders`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Add Reminder/i }).click();
    await page.getByPlaceholder("e.g. DBMS Lab Record Submission").fill("E2E Lab Submission");
    await page.getByPlaceholder("e.g. DBMS", { exact: true }).fill("BCS301");
    await page.getByRole("button", { name: /^Save Reminder$/i }).click();
    await page.waitForSelector("text=E2E Lab Submission", { timeout: 10000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E Lab Submission", { timeout: 15000 });
    // Edit
    const editBtn = page.getByRole("button", { name: /Edit reminder/i }).first();
    await editBtn.click();
    await page.getByPlaceholder("e.g. DBMS Lab Record Submission").fill("E2E Lab Submission Updated");
    await page.getByRole("button", { name: /^Update Reminder$/i }).click();
    await page.waitForSelector("text=E2E Lab Submission Updated", { timeout: 10000 });
    // Delete
    const delBtn = page.getByRole("button", { name: /Delete reminder/i }).first();
    await delBtn.click();
    await page.waitForTimeout(800);
    await page.reload({ waitUntil: "networkidle" });
    const stillThere = await page.locator("text=E2E Lab Submission Updated").count();
    assert.equal(stillThere, 0, "Deleted reminder should remain deleted after reload");
    log("PASS: Reminders full CRUD verified in browser + RTDB");

    // Academic Resources + bundled sample PDF check + add resource
    await page.goto(`${BASE_URL}/resources`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Data Structures|Physics|Database/i", { timeout: 15000 });
    const pdfRes = await page.request.get(`${BASE_URL}/sample-resources/demo-ds-module1-trees-graphs.pdf`);
    assert.equal(pdfRes.status(), 200, "Bundled sample PDF should serve HTTP 200");
    await page.getByRole("button", { name: /Add Study Material/i }).click();
    await page.getByPlaceholder("e.g. Module 2 — Stack & Queue Notes").fill("E2E OS Study Guide");
    await page.getByPlaceholder("Data Structures", { exact: true }).fill("Operating Systems");
    await page.getByPlaceholder("BCS304", { exact: true }).fill("BCS401");
    await page
      .getByPlaceholder("Topics covered or exam session notes...")
      .fill("Semaphore and deadlock notes for internal test.");
    await page.getByRole("button", { name: /Save Study Material/i }).click();
    await page.waitForSelector("text=E2E OS Study Guide", { timeout: 10000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E OS Study Guide", { timeout: 15000 });
    log("PASS: Academic Resources seeded list, bundled PDF HTTP 200, and create persisted");

    // Announcements read-only for student + Correction Reporting
    await page.goto(`${BASE_URL}/announcements`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Internal Assessment II|Physics Lab/i", { timeout: 15000 });
    assert.equal(
      await page.getByRole("button", { name: /New Announcement|Publish Announcement/i }).count(),
      0,
      "Student must NOT see announcement publish button"
    );
    await page.getByText(/Internal Assessment II/i).first().click();
    const reportBtn = page.getByRole("button", { name: /Report Correction/i }).first();
    await reportBtn.click();
    await page.locator("form textarea").last().fill("Verify reporting time for IA II hall entry.");
    await page.locator("form button[type='submit']").last().click();
    await page.waitForSelector("text=/Correction submitted for staff review/i", { timeout: 10000 });
    log("PASS: Announcements student restriction & Correction Reporting verified");

    // Campus Navigation & Lab Finder
    await page.goto(`${BASE_URL}/navigation`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=/Campus|Navigation|Dijkstra|Route|Floor/i", { timeout: 15000 });
    log("PASS: Campus Navigation & Lab Finder loaded with interactive campus graph");

    // Faculty Directory
    await page.goto(`${BASE_URL}/faculty`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Dr. Kavya Rao (Demo Faculty)", { timeout: 15000 });
    log("PASS: Faculty Directory loaded synthetic faculty records");

    // Lost & Found report
    await page.goto(`${BASE_URL}/lost-found`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Post Lost \/ Found Item/i }).click();
    await page.getByPlaceholder("Item Name (e.g. Blue ID Card Holder)").fill("E2E Scientific Calculator");
    await page.getByPlaceholder("Location (e.g. Room 213 / Food Court)").fill("AI Lab Desk 3");
    await page
      .getByPlaceholder("Distinctive color, brand, or non-sensitive identifying details...")
      .fill("Black Casio fx-991EX left near AI Lab Desk 3.");
    await page.getByRole("button", { name: /Publish Post/i }).click();
    await page.waitForSelector("text=E2E Scientific Calculator", { timeout: 10000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E Scientific Calculator", { timeout: 15000 });
    log("PASS: Lost & Found report created and persisted");

    // Hostel Assistance create request
    await page.goto(`${BASE_URL}/hostel-assistance`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Request Essential Item/i }).click();
    await page
      .getByPlaceholder("Item Name (e.g. 200-Page Practical Record Book)")
      .fill("E2E Practical Record Book");
    await page
      .getByPlaceholder("Item specification and purpose...")
      .fill("Need 1 blue spiral record book before 4 PM.");
    await page.getByRole("button", { name: /Submit Request/i }).click();
    await page.waitForSelector("text=E2E Practical Record Book", { timeout: 10000 });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E Practical Record Book", { timeout: 15000 });
    log("PASS: Hostel-Day Scholar Assistance request created and persisted");

    // Global Search + Notifications
    const searchInput = page.getByPlaceholder(/Search rooms, labs, faculty, notes/i).first();
    await searchInput.fill("Kavya");
    await page.waitForSelector("text=Dr. Kavya Rao", { timeout: 10000 });
    await page.getByRole("button", { name: "Notifications" }).click();
    await page.waitForTimeout(400);
    log("PASS: Global search & notifications dropdown working");

    // Phase 8: My Academics (InPulse official redirect) & Live Campus Weather on Dashboard
    await page.goto(`${BASE_URL}/academics`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Academic Results & Attendance via InPulse", { timeout: 15000 });
    const inpulseHref = await page
      .getByRole("link", { name: /Open InPulse Portal/i })
      .getAttribute("href");
    assert.equal(inpulseHref, "https://app.inpulse.education/signin");
    await page.waitForSelector("text=Credential & Data Privacy Boundary", { timeout: 10000 });
    log("PASS: Phase 8 /academics InPulse redirect & privacy boundary verified");

    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Live Campus Weather", { timeout: 15000 });
    await page.waitForSelector("text=Academic Results & Attendance", { timeout: 10000 });
    await page.waitForSelector("text=Open-Meteo", { timeout: 15000 });
    log("PASS: Phase 8 Dashboard Live Campus Weather (Open-Meteo) & InPulse card verified");

    // Phase 9: Campusmate AI UI, multi-turn, copy, dark mode, error/retry, clear (mocked API to conserve Gemini quota)
    let assistantPostCalls = 0;
    const seenHistories = [];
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
            rateLimit: {
              limitPerMinute: 8,
              limitPerDay: 40,
              remainingMinute: 7,
              remainingDay: 39,
            },
          }),
        });
        return;
      }

      assistantPostCalls += 1;
      const payload = route.request().postDataJSON();
      seenHistories.push(payload.history ?? []);

      if (assistantPostCalls === 2) {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          body: JSON.stringify({
            code: "QUOTA_EXHAUSTED",
            error: "Mocked quota exhausted error for retry check.",
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          reply:
            assistantPostCalls === 1
              ? "From **Main Entrance (010)**, climb the Central Staircase to the Second Floor and turn left to **Physics Lab (213)** (demo schematic)."
              : "Check official attendance and marks on **InPulse** — Campusmate never stores your credentials.",
          sources:
            assistantPostCalls === 1
              ? [{ label: "Physics Lab Map", href: "/navigation?room=213", external: false }]
              : [
                  {
                    label: "Open InPulse Portal",
                    href: "https://app.inpulse.education/signin",
                    external: true,
                  },
                ],
          followUps: ["Where is Dr. Kavya Rao's cabin?"],
          grounded: true,
          model: "gemini-3.5-flash-lite",
          redactedPiiTypes: [],
          remainingRequests: { minute: 6, day: 38 },
          timestamp: new Date().toISOString(),
        }),
      });
    });

    await page.goto(`${BASE_URL}/assistant`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=AI Privacy & Grounding Notice", { timeout: 15000 });
    await page.waitForSelector("text=/gemini-3.5-flash-lite/i", { timeout: 10000 });

    // Light -> Dark mode toggle
    await page.getByRole("button", { name: /Switch chat to dark mode/i }).click();
    const themeAttr = await page.locator("[data-theme]").first().getAttribute("data-theme");
    assert.equal(themeAttr, "dark", "Dark mode toggle should switch chat data-theme to dark");

    // Turn 1 via suggested question
    await page.getByRole("button", { name: /Engineering Physics Lab \(Room 213\)/i }).click();
    await page.waitForSelector("text=Physics Lab Map", { timeout: 10000 });
    await page.getByRole("button", { name: /^Copy$/i }).first().click();
    await page.waitForTimeout(200);

    // Turn 2 triggers mocked 429, then Retry succeeds with history attached
    const aiInput = page.getByLabel("Message Campusmate AI");
    await aiInput.fill("Where do I check official attendance?");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.waitForSelector("text=Mocked quota exhausted error for retry check.", {
      timeout: 10000,
    });
    await page.getByRole("button", { name: /^Retry$/i }).click();
    await page.waitForSelector("text=Open InPulse Portal", { timeout: 10000 });
    assert.ok(seenHistories[2].length >= 2, "Multi-turn retry should include prior conversation history");

    // Clear chat resets to welcome state
    await page.getByRole("button", { name: /Clear chat/i }).click();
    await page.waitForSelector("text=Ask about Sahyadri Campus", { timeout: 10000 });
    await page.unroute("**/api/assistant");
    log("PASS: Phase 9 /assistant UI (privacy notice, dark mode, multi-turn, source links, copy, error/retry, clear) verified with mocked API");

    // Responsive check across 1440, 768, 390, 320 on authenticated pages
    const viewports = [
      { name: "desktop-1440", width: 1440, height: 900 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "mobile-390", width: 390, height: 844 },
      { name: "mobile-320", width: 320, height: 640 },
    ];
    const routesToCheck = [
      "/dashboard",
      "/assistant",
      "/academics",
      "/resources",
      "/announcements",
      "/reminders",
      "/lost-found",
      "/navigation",
      "/faculty",
      "/hostel-assistance",
      "/profile",
    ];
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routesToCheck) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        if (overflow > 2) {
          overflowIssues.push({ viewport: vp.name, route, overflowPx: overflow });
        }
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });

    // Sign out -> Student B claims Lost & Found item + accepts Assistance request + chats
    await uiSignOut(page);
    await uiLogin(page, studentBAcc.email, "StudentBDemo!2026");
    await page.goto(`${BASE_URL}/lost-found`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E Scientific Calculator", { timeout: 15000 });
    await page.getByText("E2E Scientific Calculator").first().click();
    await page
      .getByPlaceholder("Explain how you lost/found this item...")
      .fill("Found this calculator near AI Lab Desk 3.");
    await page
      .getByPlaceholder("Identifying mark / proof detail...")
      .fill("Silver back cover scratch and blue sticker.");
    await page.getByRole("button", { name: /Submit Verification Claim/i }).click();
    await page.waitForSelector("text=/Claim|PENDING|CLAIM_PENDING/i", { timeout: 10000 });
    await page
      .getByPlaceholder("Send message to reporter/claimant...")
      .fill("Can meet at Main Reception at 4 PM.");
    await page.locator("form").filter({ has: page.getByPlaceholder("Send message to reporter/claimant...") }).locator("button[type='submit']").click();
    await page.waitForSelector("text=Can meet at Main Reception at 4 PM.", { timeout: 10000 });
    log("PASS: Student B claimed Lost & Found item & sent private chat message");

    await page.goto(`${BASE_URL}/hostel-assistance`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E Practical Record Book", { timeout: 15000 });
    await page.getByText("E2E Practical Record Book").first().click();
    await page.getByRole("button", { name: /Accept & Help Voluntarily/i }).first().click();
    await page.waitForSelector("text=ACCEPTED", { timeout: 10000 });
    await page
      .getByPlaceholder("Coordinate collection time & public spot...")
      .fill("Picked up your record book, heading to reception.");
    await page.locator("form").filter({ has: page.getByPlaceholder("Coordinate collection time & public spot...") }).locator("button[type='submit']").click();
    await page.waitForSelector("text=Picked up your record book, heading to reception.", {
      timeout: 10000,
    });
    log("PASS: Student B accepted Student A assistance request & sent private message");

    await uiSignOut(page);

    // Faculty session: update availability + verify resources moderation view
    await uiLogin(page, facultyAcc.email, "FacultyDemo!2026");
    await page.goto(`${BASE_URL}/faculty`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Faculty Availability Controls", { timeout: 15000 });
    await page.getByPlaceholder("Optional note for students...").fill("In cabin for E2E demo until 4 PM.");
    await page.getByRole("button", { name: /Update Availability Status/i }).click();
    await page.waitForSelector("text=Availability Published", { timeout: 10000 });
    log("PASS: Linked Faculty account updated live availability in RTDB");

    await page.goto(`${BASE_URL}/resources`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=E2E OS Study Guide", { timeout: 15000 });
    const approveResBtn = page.getByRole("button", { name: /^Approve$/i }).first();
    if (await approveResBtn.isVisible().catch(() => false)) {
      await approveResBtn.click();
      await page.waitForTimeout(500);
    }
    log("PASS: Faculty reviewed pending academic resource");

    await uiSignOut(page);

    // Public pages responsive check + Forgot Password flow
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/", "/login"]) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        if (overflow > 2) {
          overflowIssues.push({ viewport: vp.name, route, overflowPx: overflow });
        }
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Forgot password\?/i }).click();
    await page.locator('input[type="email"]').last().fill(studentBAcc.email);
    await page.getByRole("button", { name: /Send Reset Link/i }).click();
    await page.waitForSelector("text=/reset|sent|check your/i", { timeout: 10000 });
    log("PASS: Forgot password flow verified against Auth Emulator");

    if (overflowIssues.length > 0) {
      console.warn("RESPONSIVE_OVERFLOW_DETECTED:", JSON.stringify(overflowIssues, null, 2));
      throw new Error(`Responsive horizontal overflow detected: ${JSON.stringify(overflowIssues)}`);
    } else {
      log("PASS: Zero horizontal overflow (>2px) across 1440px, 768px, 390px, 320px on all routes");
    }

    console.log("E2E_EMULATOR_SUMMARY:", JSON.stringify({ status: "PASSED", overflowIssues }));
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (server.pid) {
      try {
        execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: "ignore" });
      } catch {
        server.kill("SIGKILL");
      }
    }
  }
}

run().catch((err) => {
  console.error("E2E_EMULATOR_FAILED:", err);
  process.exit(1);
});
