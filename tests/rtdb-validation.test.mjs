import assert from "node:assert/strict";
import {
  assertValidRecordKey,
  validateReminderCreate,
  validateReminderUpdate,
} from "../src/lib/rtdb-validators.js";

let passed = 0;

function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

run("assertValidRecordKey rejects empty keys and illegal RTDB characters", () => {
  assert.equal(assertValidRecordKey("rem_123", "Reminder ID"), "rem_123");
  assert.throws(() => assertValidRecordKey("", "Reminder ID"));
  assert.throws(() => assertValidRecordKey("   ", "Reminder ID"));
  assert.throws(() => assertValidRecordKey("bad/key", "Reminder ID"));
  assert.throws(() => assertValidRecordKey("bad.key", "Reminder ID"));
  assert.throws(() => assertValidRecordKey("bad$key", "Reminder ID"));
});

run("validateReminderCreate normalizes valid input and converts dueDate to ISO", () => {
  const res = validateReminderCreate("user_abc", {
    title: "  DBMS Lab Record  ",
    subject: "  DBMS  ",
    description: "  Bring signed sheet ",
    dueDate: "2026-12-20T10:00:00Z",
  });
  assert.equal(res.uid, "user_abc");
  assert.equal(res.title, "DBMS Lab Record");
  assert.equal(res.subject, "DBMS");
  assert.equal(res.description, "Bring signed sheet");
  assert.equal(res.dueDateIso, "2026-12-20T10:00:00.000Z");
});

run("validateReminderCreate rejects empty, short, oversized, and invalid-date records", () => {
  assert.throws(() => validateReminderCreate("user_abc", null));
  assert.throws(() => validateReminderCreate("user_abc", { title: "A", subject: "CS", dueDate: "2026-12-20" }));
  assert.throws(() => validateReminderCreate("user_abc", { title: "X".repeat(161), subject: "CS", dueDate: "2026-12-20" }));
  assert.throws(() => validateReminderCreate("user_abc", { title: "Valid", subject: "S".repeat(101), dueDate: "2026-12-20" }));
  assert.throws(() => validateReminderCreate("user_abc", { title: "Valid", subject: "CS", description: "D".repeat(1001), dueDate: "2026-12-20" }));
  assert.throws(() => validateReminderCreate("user_abc", { title: "Valid", subject: "CS", dueDate: "not-a-date" }));
});

run("validateReminderUpdate blocks ownership/id tampering and non-boolean completion", () => {
  assert.throws(() => validateReminderUpdate("u1", "r1", { uid: "u2" }));
  assert.throws(() => validateReminderUpdate("u1", "r1", { id: "r2" }));
  assert.throws(() => validateReminderUpdate("u1", "r1", { isCompleted: "yes" }));
  assert.throws(() => validateReminderUpdate("u1", "r1", { title: "x" }));
  assert.throws(() => validateReminderUpdate("u1", "r1", { dueDate: "invalid" }));
});

run("validateReminderUpdate sets completedAt cleanly when toggling completion", () => {
  const done = validateReminderUpdate("u1", "r1", { isCompleted: true });
  assert.equal(done.sanitized.isCompleted, true);
  assert.ok(done.sanitized.completedAt);

  const reopened = validateReminderUpdate("u1", "r1", { isCompleted: false });
  assert.equal(reopened.sanitized.isCompleted, false);
  assert.equal(reopened.sanitized.completedAt, null);
});

console.log(`\nRTDB validation regression tests passed: ${passed}/${passed}`);
