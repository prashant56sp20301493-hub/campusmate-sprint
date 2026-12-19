import { chromium } from "playwright";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3100";
const SHOT_DIR = process.env.E2E_SHOT_DIR || path.resolve("C:/Users/Prash/.gemini/antigravity/brain/9d2ac3f7-7c86-4914-914f-e209ec6c888a");
fs.mkdirSync(SHOT_DIR, { recursive: true });

async function checkNoOverflow(page, label, width) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  console.log(`  [${width}px] ${label}: overflow=${overflow}px`);
  assert.ok(overflow <= 2, `Horizontal overflow on ${label} at ${width}px: ${overflow}px`);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // 1. Landing page & responsiveness
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    await checkNoOverflow(page, "Landing", 1440);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-landing.png"), fullPage: false });
    results.push("PASS: Landing page renders cleanly (1440px)");

    // 2. 3-category Login Page (Student / Faculty & Staff / Administrator)
    await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    const tabs = await page.locator('[role="tab"]').allInnerTexts();
    console.log("  Login tabs:", tabs);
    assert.equal(tabs.length, 3, `Expected 3 login category tabs, got ${tabs.length}`);
    assert.ok(tabs.some((t) => /student/i.test(t)));
    assert.ok(tabs.some((t) => /faculty/i.test(t)));
    assert.ok(tabs.some((t) => /administrator/i.test(t)));
    await checkNoOverflow(page, "Login Student", 1440);
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-login-student.png"), fullPage: false });

    await page.locator('[role="tab"]', { hasText: /Faculty/i }).click();
    await page.waitForTimeout(200);
    const facultyText = await page.innerText("body");
    assert.ok(/Faculty & Staff Sign In/i.test(facultyText));
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-login-faculty.png"), fullPage: false });

    await page.locator('[role="tab"]', { hasText: /Administrator/i }).click();
    await page.waitForTimeout(200);
    const adminText = await page.innerText("body");
    assert.ok(/No public administrator registration/i.test(adminText));
    await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-login-admin.png"), fullPage: false });
    results.push("PASS: 3-category Login page (Student / Faculty & Staff / Administrator)");

    // 3. Register page
    await page.goto(`${BASE_URL}/register`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    await checkNoOverflow(page, "Register", 1440);
    results.push("PASS: Register page renders without overflow");

    // 4. Protected route enforcement (unauthenticated redirected to /login)
    await page.goto(`${BASE_URL}/navigation`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    assert.ok(page.url().includes("/login"), `Expected /navigation redirect to /login, got ${page.url()}`);
    results.push("PASS: Protected /navigation redirects unauthenticated users to /login");

    // 5. Public API health & weather checks
    const healthRes = await page.request.get(`${BASE_URL}/api/health`);
    assert.equal(healthRes.status(), 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);
    results.push("PASS: /api/health returns 200 ok=true");

    const aiUnauth = await page.request.post(`${BASE_URL}/api/assistant`, {
      data: { message: "Where is CSE Dept?" },
    });
    assert.equal(aiUnauth.status(), 401, `Expected 401 on unauth /api/assistant, got ${aiUnauth.status()}`);
    results.push("PASS: /api/assistant rejects unauthenticated request with 401");

    // 6. Responsive checks on public pages (1024, 768, 390, 320)
    for (const w of [1024, 768, 390, 320]) {
      await page.setViewportSize({ width: w, height: w <= 400 ? 844 : 800 });
      await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      await checkNoOverflow(page, "Login", w);
      if (w === 390) {
        await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-mobile-login.png"), fullPage: false });
      }
      await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      await checkNoOverflow(page, "Landing", w);
      if (w === 390) {
        await page.screenshot({ path: path.join(SHOT_DIR, "phase10b-mobile-landing.png"), fullPage: false });
      }
    }
    results.push("PASS: Zero horizontal overflow across 1440/1024/768/390/320px");

    // 7. Verify ALL 6 floor plan images + all 6 sample PDFs return HTTP 200
    for (const f of ["ground-floor", "first-floor", "second-floor", "third-floor", "fourth-floor", "fifth-floor"]) {
      const r = await page.request.get(`${BASE_URL}/campus/floors/${f}.jpg`);
      assert.equal(r.status(), 200, `Floor image failed: ${f}`);
    }
    const mp = await page.request.get(`${BASE_URL}/campus/master-plan.jpg`);
    assert.equal(mp.status(), 200, "Master plan image failed");
    for (const pdf of [
      "demo-dbms-internal-qp.pdf",
      "demo-dlco-unit1-notes.pdf",
      "demo-ds-module1-trees-graphs.pdf",
      "demo-eng-maths-transforms.pdf",
      "demo-os-page-replacement.pdf",
      "demo-physics-lab-manual-213.pdf",
    ]) {
      const r = await page.request.get(`${BASE_URL}/sample-resources/${pdf}`);
      assert.equal(r.status(), 200, `Sample PDF failed: ${pdf}`);
    }
    results.push("PASS: All 6 floor plan images, master plan & 6 sample PDFs return HTTP 200");

    console.log("\n" + results.join("\n"));
    console.log(`\nPHASE10B_SMOKE_E2E_PASSED: ${results.length}/${results.length}`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
