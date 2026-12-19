/**
 * Pure input validation helpers for Firebase Realtime Database CRUD operations.
 * Mirrors constraints enforced in database.rules.json to reject invalid or empty
 * records before sending network writes.
 */

const INVALID_RTDB_KEY_RE = /[.#$[\]/]/;

export function assertValidRecordKey(value, label = "Record ID") {
  const clean = String(value ?? "").trim();
  if (!clean) {
    throw new Error(`${label} is required.`);
  }
  if (INVALID_RTDB_KEY_RE.test(clean)) {
    throw new Error(`${label} contains invalid Firebase Realtime Database key characters.`);
  }
  return clean;
}

export function validateReminderCreate(uid, input) {
  const cleanUid = assertValidRecordKey(uid, "User UID");
  if (!input || typeof input !== "object") {
    throw new Error("Reminder payload is required.");
  }
  const title = String(input.title ?? "").trim();
  if (title.length < 2 || title.length > 160) {
    throw new Error("Reminder title must be between 2 and 160 characters.");
  }
  const subject = String(input.subject ?? "").trim();
  if (subject.length > 100) {
    throw new Error("Reminder subject must be 100 characters or fewer.");
  }
  const description = input.description == null ? null : String(input.description).trim() || null;
  if (description && description.length > 1000) {
    throw new Error("Reminder description must be 1,000 characters or fewer.");
  }
  const parsedDue = new Date(input.dueDate);
  if (!input.dueDate || Number.isNaN(parsedDue.getTime())) {
    throw new Error("A valid reminder due date is required.");
  }
  return {
    uid: cleanUid,
    title,
    subject,
    description,
    dueDateIso: parsedDue.toISOString(),
  };
}

export function validateReminderUpdate(uid, reminderId, patch) {
  const cleanUid = assertValidRecordKey(uid, "User UID");
  const cleanId = assertValidRecordKey(reminderId, "Reminder ID");
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    throw new Error("Reminder update payload is required.");
  }
  if ("uid" in patch && patch.uid !== cleanUid) {
    throw new Error("Reminder ownership (uid) cannot be changed.");
  }
  if ("id" in patch && patch.id !== cleanId) {
    throw new Error("Reminder identifier (id) cannot be changed.");
  }
  const sanitized = {};
  if (patch.title !== undefined) {
    const title = String(patch.title).trim();
    if (title.length < 2 || title.length > 160) {
      throw new Error("Reminder title must be between 2 and 160 characters.");
    }
    sanitized.title = title;
  }
  if (patch.subject !== undefined) {
    const subject = String(patch.subject).trim();
    if (subject.length > 100) {
      throw new Error("Reminder subject must be 100 characters or fewer.");
    }
    sanitized.subject = subject;
  }
  if (patch.description !== undefined) {
    const desc = patch.description == null ? null : String(patch.description).trim() || null;
    if (desc && desc.length > 1000) {
      throw new Error("Reminder description must be 1,000 characters or fewer.");
    }
    sanitized.description = desc;
  }
  if (patch.dueDate !== undefined) {
    const parsedDue = new Date(patch.dueDate);
    if (Number.isNaN(parsedDue.getTime())) {
      throw new Error("A valid reminder due date is required.");
    }
    sanitized.dueDate = parsedDue.toISOString();
  }
  if (patch.category !== undefined) {
    sanitized.category = patch.category;
  }
  if (patch.priority !== undefined) {
    sanitized.priority = patch.priority;
  }
  if (patch.isCompleted !== undefined) {
    if (typeof patch.isCompleted !== "boolean") {
      throw new Error("Reminder completion flag must be a boolean.");
    }
    sanitized.isCompleted = patch.isCompleted;
    sanitized.completedAt = patch.isCompleted ? new Date().toISOString() : null;
  }
  return { uid: cleanUid, reminderId: cleanId, sanitized };
}
