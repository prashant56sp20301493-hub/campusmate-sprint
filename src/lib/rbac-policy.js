/**
 * Pure RBAC policy helpers shared by server token verification,
 * route handlers, page guards, and automated Node tests.
 */

export const VALID_ROLES = new Set(["ADMIN", "FACULTY", "STUDENT", "GUEST"]);
export const VALID_MEMBERSHIP_STATUSES = new Set([
  "VERIFIED_STUDENT",
  "DEMO_APPROVED",
  "STAFF",
  "EMAIL_UNVERIFIED",
  "PENDING_ENROLLMENT",
  "SUSPENDED",
]);

/**
 * Resolve the effective role and membership status from verified token claims
 * and the user's authoritative RTDB `memberships/{uid}` record (if present).
 *
 * - Missing RTDB record preserves token-derived claims (e.g., initial admin bootstrap).
 * - Existing RTDB record overrides role and status for ALL roles, including ADMIN/FACULTY,
 *   so suspension, demotion, or revocation takes effect immediately without waiting for
 *   the 1-hour Firebase ID token to expire.
 * - DEMO_APPROVED is preserved accurately rather than folded into VERIFIED_STUDENT.
 */
export function resolveAuthoritativeMembership(tokenRole, tokenStatus, membershipRecord) {
  let role = VALID_ROLES.has(tokenRole) ? tokenRole : "GUEST";
  let membershipStatus = VALID_MEMBERSHIP_STATUSES.has(tokenStatus)
    ? tokenStatus
    : "PENDING_ENROLLMENT";

  if (!membershipRecord || typeof membershipRecord !== "object") {
    return { role, membershipStatus };
  }

  if (VALID_ROLES.has(membershipRecord.role)) {
    role = membershipRecord.role;
  }

  if (VALID_MEMBERSHIP_STATUSES.has(membershipRecord.membershipStatus)) {
    membershipStatus = membershipRecord.membershipStatus;
  }

  return { role, membershipStatus };
}

/**
 * Return true if the verified user is actively authorized to access Campusmate AI.
 * Suspended users are ALWAYS denied, even if they hold an ADMIN or FACULTY role.
 */
export function isAuthorizedForAssistant(user) {
  if (!user || typeof user !== "object") {
    return false;
  }
  if (user.membershipStatus === "SUSPENDED") {
    return false;
  }
  if (user.role === "ADMIN" || user.role === "FACULTY") {
    return true;
  }
  if (
    user.role === "STUDENT" &&
    (user.membershipStatus === "VERIFIED_STUDENT" ||
      user.membershipStatus === "DEMO_APPROVED" ||
      user.membershipStatus === "STAFF")
  ) {
    return true;
  }
  return false;
}

/**
 * Return true if the verified user holds one of the allowed roles and is not suspended.
 */
export function hasActiveRole(user, allowedRoles) {
  if (!user || typeof user !== "object" || !Array.isArray(allowedRoles)) {
    return false;
  }
  if (user.membershipStatus === "SUSPENDED") {
    return false;
  }
  return allowedRoles.includes(user.role);
}

/**
 * Validate an administrator membership update request before writing to RTDB.
 * Returns null if valid, or a safe error message if invalid or unauthorized.
 */
export function validateAdminMembershipUpdate(actor, targetUid, patch) {
  if (!actor || actor.role !== "ADMIN" || actor.membershipStatus === "SUSPENDED") {
    return "Only an active Administrator can modify user roles or membership status.";
  }
  const cleanTargetUid = String(targetUid ?? "").trim();
  if (!cleanTargetUid) {
    return "A valid target user UID is required.";
  }
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    return "A valid membership update payload is required.";
  }
  if (patch.role !== undefined && !VALID_ROLES.has(patch.role)) {
    return "Invalid role value supplied.";
  }
  if (
    patch.membershipStatus !== undefined &&
    !VALID_MEMBERSHIP_STATUSES.has(patch.membershipStatus)
  ) {
    return "Invalid membership status supplied.";
  }
  if (
    actor.uid &&
    actor.uid === cleanTargetUid &&
    (patch.role && patch.role !== "ADMIN")
  ) {
    return "Administrators cannot demote their own active account.";
  }
  if (
    actor.uid &&
    actor.uid === cleanTargetUid &&
    patch.membershipStatus === "SUSPENDED"
  ) {
    return "Administrators cannot suspend their own active account.";
  }
  return null;
}

