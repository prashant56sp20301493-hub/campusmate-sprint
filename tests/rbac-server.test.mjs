import assert from "node:assert/strict";
import {
  hasActiveRole,
  isAuthorizedForAssistant,
  resolveAuthoritativeMembership,
} from "../src/lib/rbac-policy.js";

let passed = 0;

function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

run("Missing RTDB membership preserves token-derived claims (bootstrap case)", () => {
  assert.deepEqual(
    resolveAuthoritativeMembership("ADMIN", "STAFF", null),
    { role: "ADMIN", membershipStatus: "STAFF" }
  );
  assert.deepEqual(
    resolveAuthoritativeMembership("STUDENT", "EMAIL_UNVERIFIED", undefined),
    { role: "STUDENT", membershipStatus: "EMAIL_UNVERIFIED" }
  );
});

run("Suspended verified student is downgraded immediately by RTDB membership", () => {
  assert.deepEqual(
    resolveAuthoritativeMembership("STUDENT", "VERIFIED_STUDENT", {
      role: "STUDENT",
      membershipStatus: "SUSPENDED",
    }),
    { role: "STUDENT", membershipStatus: "SUSPENDED" }
  );
});

run("Suspended or demoted ADMIN/FACULTY loses privileges immediately despite cached token claim", () => {
  assert.deepEqual(
    resolveAuthoritativeMembership("ADMIN", "STAFF", {
      role: "ADMIN",
      membershipStatus: "SUSPENDED",
    }),
    { role: "ADMIN", membershipStatus: "SUSPENDED" }
  );
  assert.deepEqual(
    resolveAuthoritativeMembership("FACULTY", "STAFF", {
      role: "STUDENT",
      membershipStatus: "VERIFIED_STUDENT",
    }),
    { role: "STUDENT", membershipStatus: "VERIFIED_STUDENT" }
  );
  assert.deepEqual(
    resolveAuthoritativeMembership("ADMIN", "STAFF", {
      role: "GUEST",
      membershipStatus: "PENDING_ENROLLMENT",
    }),
    { role: "GUEST", membershipStatus: "PENDING_ENROLLMENT" }
  );
});

run("DEMO_APPROVED status is preserved accurately instead of folded into VERIFIED_STUDENT", () => {
  assert.deepEqual(
    resolveAuthoritativeMembership("GUEST", "PENDING_ENROLLMENT", {
      role: "STUDENT",
      membershipStatus: "DEMO_APPROVED",
    }),
    { role: "STUDENT", membershipStatus: "DEMO_APPROVED" }
  );
});

run("Unknown/tampered RTDB role or status values fail closed", () => {
  assert.deepEqual(
    resolveAuthoritativeMembership("GUEST", "PENDING_ENROLLMENT", {
      role: "SUPERADMIN",
      membershipStatus: "BYPASSED",
    }),
    { role: "GUEST", membershipStatus: "PENDING_ENROLLMENT" }
  );
  assert.deepEqual(
    resolveAuthoritativeMembership("UNKNOWN", "INVALID", null),
    { role: "GUEST", membershipStatus: "PENDING_ENROLLMENT" }
  );
});

run("isAuthorizedForAssistant enforces active membership and blocks suspended users of any role", () => {
  assert.equal(isAuthorizedForAssistant({ role: "ADMIN", membershipStatus: "STAFF" }), true);
  assert.equal(isAuthorizedForAssistant({ role: "FACULTY", membershipStatus: "STAFF" }), true);
  assert.equal(isAuthorizedForAssistant({ role: "STUDENT", membershipStatus: "VERIFIED_STUDENT" }), true);
  assert.equal(isAuthorizedForAssistant({ role: "STUDENT", membershipStatus: "DEMO_APPROVED" }), true);

  assert.equal(isAuthorizedForAssistant({ role: "ADMIN", membershipStatus: "SUSPENDED" }), false);
  assert.equal(isAuthorizedForAssistant({ role: "FACULTY", membershipStatus: "SUSPENDED" }), false);
  assert.equal(isAuthorizedForAssistant({ role: "STUDENT", membershipStatus: "SUSPENDED" }), false);
  assert.equal(isAuthorizedForAssistant({ role: "STUDENT", membershipStatus: "EMAIL_UNVERIFIED" }), false);
  assert.equal(isAuthorizedForAssistant({ role: "GUEST", membershipStatus: "PENDING_ENROLLMENT" }), false);
  assert.equal(isAuthorizedForAssistant(null), false);
});

run("hasActiveRole enforces role allowlist and rejects suspended accounts", () => {
  assert.equal(hasActiveRole({ role: "ADMIN", membershipStatus: "STAFF" }, ["ADMIN"]), true);
  assert.equal(hasActiveRole({ role: "FACULTY", membershipStatus: "STAFF" }, ["FACULTY", "ADMIN"]), true);
  assert.equal(hasActiveRole({ role: "STUDENT", membershipStatus: "VERIFIED_STUDENT" }, ["FACULTY", "ADMIN"]), false);
  assert.equal(hasActiveRole({ role: "ADMIN", membershipStatus: "SUSPENDED" }, ["ADMIN"]), false);
  assert.equal(hasActiveRole({ role: "FACULTY", membershipStatus: "SUSPENDED" }, ["FACULTY", "ADMIN"]), false);
  assert.equal(hasActiveRole(null, ["ADMIN"]), false);
});

console.log(`\nRBAC server policy tests passed: ${passed}/${passed}`);
