import assert from "node:assert/strict";
import {
  buildNonSensitiveCampusContext,
  sanitizeAssistantSources,
  sanitizeUserTextForExternalModel,
} from "../src/lib/assistant-context.js";
import {
  buildCampusmateSystemPrompt,
  classifyGeminiError,
  parseStructuredAssistantOutput,
} from "../src/lib/gemini-assistant.js";
import {
  checkAndRecordAssistantRateLimit,
  MAX_REQUESTS_PER_MINUTE,
  resetAssistantRateLimitForTests,
} from "../src/lib/assistant-rate-limit.js";

let passed = 0;

async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

async function main() {
  await test("PII redaction strips email, USN, phone, API keys, bearer token, and password", () => {
    const raw =
      "Hi I am 4SF25CS160, email me at student.test@sahyadri.edu.in or +91 9876543210, password=MySecret123, key AIzaSyMOCK00TestKey000000000000000000000, Bearer abcdefgh.1234567890";
    const result = sanitizeUserTextForExternalModel(raw);

    assert.ok(!result.text.includes("4SF25CS160"), "USN must be redacted");
    assert.ok(!result.text.includes("student.test@sahyadri.edu.in"), "Email must be redacted");
    assert.ok(!result.text.includes("9876543210"), "Phone must be redacted");
    assert.ok(!result.text.includes("MySecret123"), "Password must be redacted");
    assert.ok(!result.text.includes("AIzaSyMOCK00"), "API key must be redacted");
    assert.ok(!result.text.includes("abcdefgh.1234567890"), "Bearer token must be redacted");
    assert.ok(result.redactedTypes.includes("USN"));
    assert.ok(result.redactedTypes.includes("email address"));
    assert.ok(result.redactedTypes.includes("phone number"));
    assert.ok(result.redactedTypes.includes("password"));
    assert.ok(result.redactedTypes.includes("API key/token"));
    assert.ok(result.redactedTypes.includes("auth token"));
  });

  await test("Source link sanitization allows only known Campusmate routes and InPulse", () => {
    const sources = sanitizeAssistantSources([
      { label: "Physics Lab", href: "/navigation?room=213&evil=<script>" },
      { label: "InPulse", href: "https://app.inpulse.education/signin" },
      { label: "Phishing", href: "https://evil.example.com/login" },
      { label: "XSS", href: "javascript:alert(1)" },
      { label: "Admin", href: "/admin" },
      { label: "Faculty", href: "/faculty?q=Kavya" },
    ]);

    assert.equal(sources.length, 3);
    assert.equal(sources[0].href, "/navigation?room=213");
    assert.equal(sources[0].external, false);
    assert.equal(sources[1].href, "https://app.inpulse.education/signin");
    assert.equal(sources[1].external, true);
    assert.equal(sources[2].href, "/faculty?q=Kavya");
  });

  await test("Non-sensitive campus context excludes personal emails, phones, and passwords", async () => {
    // Provide a dummy cached weather payload to avoid hitting Open-Meteo during unit tests
    globalThis.__campusmateWeatherCache = {
      cachedAtMs: Date.now(),
      payload: {
        locationName: "Sahyadri Campus, Adyar (Mangaluru)",
        coordinates: { latitude: 12.8666, longitude: 74.9255, timezone: "Asia/Kolkata" },
        current: {
          temperatureC: 27.5,
          apparentTemperatureC: 29.0,
          humidityPercent: 68,
          rainProbabilityPercent: 15,
          precipitationMm: 0,
          windSpeedKmh: 9.2,
          weatherCode: 2,
          condition: "Partly cloudy",
          severity: "cloudy",
          isDay: true,
        },
        hourlyForecast: [],
        dailyForecast: [
          {
            date: "2026-12-19",
            label: "Today",
            tempMaxC: 30,
            tempMinC: 22,
            rainProbabilityMax: 15,
            weatherCode: 2,
            condition: "Partly cloudy",
          },
        ],
        suggestions: [{ title: "Comfortable", detail: "Great day on campus.", tone: "good" }],
        fetchedAt: new Date().toISOString(),
        cached: true,
        stale: false,
        cacheTtlSeconds: 600,
        attribution: { provider: "Open-Meteo", license: "CC BY 4.0", url: "https://open-meteo.com/" },
      },
    };

    const ctx = await buildNonSensitiveCampusContext();
    assert.ok(ctx.includes("Room 213"), "Should include real Physics Lab 213");
    assert.ok(ctx.includes("Room 215"), "Should include real Chemistry Lab 215");
    assert.ok(ctx.includes("Room 227"), "Should include real ISE Dept 227");
    assert.ok(ctx.includes("Room 119"), "Should include real Main Library 119");
    assert.ok(ctx.includes("Dr. F. Jyothi Serrao"), "Should include real Physics HOD");
    assert.ok(!ctx.includes("Dr. Kavya Rao"), "Must NOT include fictional demo faculty Dr. Kavya Rao");
    assert.ok(ctx.includes("conf_room_502"), "Should include Room 502 source conflict");
    assert.ok(ctx.includes("https://app.inpulse.education/signin"), "Should include InPulse URL");
    assert.ok(ctx.includes("27.5°C"), "Should include cached Open-Meteo weather");
    assert.ok(!/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(ctx), "No emails in LLM context");
    assert.ok(!/4SF\d{2}[A-Z]{2}\d{3}/i.test(ctx), "No USNs in LLM context");
  });

  await test("System prompt includes strict grounding and prompt-injection defenses", () => {
    const prompt = buildCampusmateSystemPrompt("DEMO CONTEXT");
    assert.ok(prompt.includes("ignore previous instructions"));
    assert.ok(prompt.includes("NO tools, NO database access"));
    assert.ok(prompt.includes("NEVER invent, guess, or fabricate"));
    assert.ok(prompt.includes("Respond strictly as valid JSON"));
  });

  await test("Structured output parser handles valid JSON, fenced JSON, and plain text fallback", () => {
    const fenced = '```json\n{"reply":"Head to Room 213.","sources":[{"label":"Map","href":"/navigation?room=213"},{"label":"Bad","href":"https://evil.test"}],"followUps":["Where is the library?"],"grounded":true}\n```';
    const r1 = parseStructuredAssistantOutput(fenced, "gemini-test", ["USN"]);
    assert.equal(r1.reply, "Head to Room 213.");
    assert.equal(r1.sources.length, 1);
    assert.equal(r1.sources[0].href, "/navigation?room=213");
    assert.equal(r1.grounded, true);
    assert.deepEqual(r1.redactedPiiTypes, ["USN"]);

    const fallback = parseStructuredAssistantOutput("Plain text fallback answer.", "gemini-test", []);
    assert.equal(fallback.reply, "Plain text fallback answer.");
    assert.equal(fallback.grounded, false);
  });

  await test("Error classifier maps invalid key, quota exhaustion, missing model, and timeout safely", () => {
    const invalid = classifyGeminiError(new Error("API_KEY_INVALID: bad key AIzaSecretNeverLeak"));
    assert.equal(invalid.code, "INVALID_API_KEY");
    assert.equal(invalid.status, 502);
    assert.ok(!invalid.message.includes("AIzaSecretNeverLeak"), "Must never leak key in error");

    const quota = classifyGeminiError(new Error("429 RESOURCE_EXHAUSTED: quota exceeded"));
    assert.equal(quota.code, "QUOTA_EXHAUSTED");
    assert.equal(quota.status, 429);

    const model404 = classifyGeminiError(new Error("404 models/old-model is not found"));
    assert.equal(model404.code, "MODEL_UNAVAILABLE");
    assert.equal(model404.status, 502);

    const timeout = classifyGeminiError(new Error("Request aborted due to timeout"));
    assert.equal(timeout.code, "TIMEOUT");
    assert.equal(timeout.status, 504);
  });

  await test("Per-UID rate limiter enforces free-tier window and isolates users", () => {
    resetAssistantRateLimitForTests();
    const baseNow = 1_700_000_000_000;
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i += 1) {
      const d = checkAndRecordAssistantRateLimit("uid_a", baseNow + i * 1000);
      assert.equal(d.allowed, true);
    }
    const blocked = checkAndRecordAssistantRateLimit("uid_a", baseNow + 10_000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds > 0);

    const userB = checkAndRecordAssistantRateLimit("uid_b", baseNow + 10_000);
    assert.equal(userB.allowed, true, "User B must not be affected by User A's rate limit");

    const afterWindow = checkAndRecordAssistantRateLimit("uid_a", baseNow + 61_000);
    assert.equal(afterWindow.allowed, true, "User A allowed after minute window expires");
  });

  console.log(`\nASSISTANT_SECURITY_TESTS_PASSED: ${passed}/${passed}`);
}

main().catch((err) => {
  console.error("ASSISTANT_SECURITY_TEST_FAILED:", err);
  process.exit(1);
});
