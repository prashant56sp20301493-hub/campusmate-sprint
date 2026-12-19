import assert from "node:assert/strict";
import {
  validateEmailInput,
  validatePasswordInput,
  validateSahyadriStudentEmail,
  validateStudentEnrollmentMatch,
  validateUsn,
} from "../src/lib/validators.js";

let passed = 0;

function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

run("validateEmailInput normalizes whitespace and casing", () => {
  const res = validateEmailInput("  Aarav.CS24@Sahyadri.Edu.In  ");
  assert.equal(res.valid, true);
  assert.equal(res.normalized, "aarav.cs24@sahyadri.edu.in");
});

run("validateEmailInput rejects empty, malformed, and oversized emails", () => {
  assert.equal(validateEmailInput("").valid, false);
  assert.equal(validateEmailInput("   ").valid, false);
  assert.equal(validateEmailInput("not-an-email").valid, false);
  assert.equal(validateEmailInput("user@domain").valid, false);
  assert.equal(validateEmailInput("user@domain.").valid, false);
  assert.equal(validateEmailInput(`${"a".repeat(155)}@example.com`).valid, false);
});

run("validatePasswordInput enforces minimum length and complexity", () => {
  assert.equal(validatePasswordInput("", { minLength: 8, requireComplexity: true }).valid, false);
  assert.equal(validatePasswordInput("short1", { minLength: 8, requireComplexity: true }).valid, false);
  assert.equal(validatePasswordInput("onlyletters", { minLength: 8, requireComplexity: true }).valid, false);
  assert.equal(validatePasswordInput("12345678", { minLength: 8, requireComplexity: true }).valid, false);
  assert.equal(validatePasswordInput("ValidPass1", { minLength: 8, requireComplexity: true }).valid, true);
});

run("validateSahyadriStudentEmail enforces institutional domain and pattern", () => {
  assert.equal(validateSahyadriStudentEmail("aarav.cs24@sahyadri.edu.in").valid, true);
  assert.equal(validateSahyadriStudentEmail("aarav.is2024@sahyadri.edu.in").valid, true);
  assert.equal(validateSahyadriStudentEmail("aarav@gmail.com").valid, false);
  assert.equal(validateSahyadriStudentEmail("admin@sahyadri.edu.in").valid, false);
});

run("validateUsn normalizes casing and checks Sahyadri format", () => {
  const ok = validateUsn("  4sf24cs001 ");
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, "4SF24CS001");
  assert.equal(validateUsn("1RV24CS001").valid, false);
  assert.equal(validateUsn("4SF24CS1").valid, false);
});

run("validateStudentEnrollmentMatch verifies email, USN, branch, and admission year", () => {
  assert.equal(
    validateStudentEnrollmentMatch({
      email: "aarav.cs24@sahyadri.edu.in",
      usn: "4SF24CS001",
      branch: "CS",
      admissionYear: 2024,
    }).valid,
    true
  );
  assert.equal(
    validateStudentEnrollmentMatch({
      email: "aarav.cs24@sahyadri.edu.in",
      usn: "4SF23CS001",
      branch: "CS",
      admissionYear: 2024,
    }).valid,
    false
  );
  assert.equal(
    validateStudentEnrollmentMatch({
      email: "aarav.cs24@sahyadri.edu.in",
      usn: "4SF24IS001",
      branch: "CS",
      admissionYear: 2024,
    }).valid,
    false
  );
});

console.log(`\nAuth validation regression tests passed: ${passed}/${passed}`);
