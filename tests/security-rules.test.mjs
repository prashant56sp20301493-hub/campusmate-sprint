/**
 * Campusmate Firebase Realtime Database Security Rules Test Suite
 * Uses @firebase/rules-unit-testing against the Firebase Local Emulator Suite
 * on an isolated demo project (`demo-campusmate`).
 *
 * Run via:
 *   npx firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"
 */
import fs from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { get, ref, remove, set, update } from "firebase/database";

const PROJECT_ID = "demo-campusmate";
const rules = fs.readFileSync("database.rules.json", "utf8");

// Parse emulator host if running under `firebase emulators:exec`
const emuEnv = process.env.FIREBASE_DATABASE_EMULATOR_HOST || "127.0.0.1:9000";
const [host, portStr] = emuEnv.split(":");
const port = Number(portStr) || 9000;

let testEnv;
try {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    database: {
      host,
      port,
      rules,
    },
  });
} catch (err) {
  console.error("Failed to initialize @firebase/rules-unit-testing environment:", err);
  process.exit(1);
}

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    throw err;
  }
}

try {
  // Seed baseline memberships & faculty link with rules disabled
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.database();
    const now = Date.now();
    await set(ref(db, "memberships"), {
      guest_uid: {
        uid: "guest_uid",
        email: "visitor@gmail.com",
        usn: "",
        role: "GUEST",
        membershipStatus: "PENDING_ENROLLMENT",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      },
      unverified_uid: {
        uid: "unverified_uid",
        email: "skipped.cs24@sahyadri.edu.in",
        usn: "4SF24CS088",
        role: "STUDENT",
        membershipStatus: "PENDING_ENROLLMENT",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      },
      studentA_uid: {
        uid: "studentA_uid",
        email: "studenta.cs24@sahyadri.edu.in",
        usn: "4SF24CS001",
        role: "STUDENT",
        membershipStatus: "VERIFIED_STUDENT",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      },
      studentB_uid: {
        uid: "studentB_uid",
        email: "studentb.is23@sahyadri.edu.in",
        usn: "4SF23IS002",
        role: "STUDENT",
        membershipStatus: "VERIFIED_STUDENT",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      },
      studentC_uid: {
        uid: "studentC_uid",
        email: "studentc.ec24@sahyadri.edu.in",
        usn: "4SF24EC003",
        role: "STUDENT",
        membershipStatus: "VERIFIED_STUDENT",
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      },
      faculty_uid: {
        uid: "faculty_uid",
        email: "kavya.demo.faculty@sahyadri.edu.in",
        usn: "",
        role: "FACULTY",
        membershipStatus: "STAFF",
        isDemo: true,
        linkedFacultyId: "fac_demo_kavya",
        createdAt: now,
        updatedAt: now,
      },
      admin_uid: {
        uid: "admin_uid",
        email: "admin.demo@sahyadri.edu.in",
        usn: "",
        role: "ADMIN",
        membershipStatus: "STAFF",
        isDemo: true,
        createdAt: now,
        updatedAt: now,
      },
    });

    await set(ref(db, "faculty/fac_demo_kavya"), {
      id: "fac_demo_kavya",
      linkedUid: "faculty_uid",
      departmentCode: "CSE",
      departmentName: "Computer Science & Engineering",
      fullName: "Dr. Kavya Rao (Demo Faculty)",
      designation: "Associate Professor",
      roleCategory: "FACULTY",
      isDemo: true,
    });

    await set(ref(db, "campus/rooms/r_213"), {
      id: "r_213",
      roomNumber: "213",
      name: "Engineering Physics Laboratory",
      floorName: "Second Floor",
    });
  });

  const unauthDb = testEnv.unauthenticatedContext().database();
  const guestDb = testEnv
    .authenticatedContext("guest_uid", {
      email: "visitor@gmail.com",
      email_verified: true,
    })
    .database();
  const unverifiedDb = testEnv
    .authenticatedContext("unverified_uid", {
      email: "skipped.cs24@sahyadri.edu.in",
      email_verified: false,
    })
    .database();
  const studentADb = testEnv
    .authenticatedContext("studentA_uid", {
      email: "studenta.cs24@sahyadri.edu.in",
      email_verified: true,
    })
    .database();
  const studentBDb = testEnv
    .authenticatedContext("studentB_uid", {
      email: "studentb.is23@sahyadri.edu.in",
      email_verified: true,
    })
    .database();
  const studentCDb = testEnv
    .authenticatedContext("studentC_uid", {
      email: "studentc.ec24@sahyadri.edu.in",
      email_verified: true,
    })
    .database();
  const facultyDb = testEnv
    .authenticatedContext("faculty_uid", {
      email: "kavya.demo.faculty@sahyadri.edu.in",
      email_verified: true,
      role: "FACULTY",
    })
    .database();
  const adminDb = testEnv
    .authenticatedContext("admin_uid", {
      email: "admin.demo@sahyadri.edu.in",
      email_verified: true,
      role: "ADMIN",
    })
    .database();

  console.log("Running Campusmate Firebase RTDB Security Rules Suite...");

  // 1. Default deny & unauthenticated isolation
  await test("Unauthenticated user denied root & campus & reminders read", async () => {
    await assertFails(get(ref(unauthDb, "/")));
    await assertFails(get(ref(unauthDb, "campus/rooms/r_213")));
    await assertFails(get(ref(unauthDb, "reminders/studentA_uid")));
  });

  // 2. Guest & unverified (skipVerificationEmail) isolation
  await test("Guest & unverified skipVerificationEmail accounts denied institutional data", async () => {
    await assertFails(get(ref(guestDb, "campus/rooms/r_213")));
    await assertFails(get(ref(guestDb, "faculty")));
    await assertFails(get(ref(unverifiedDb, "campus/rooms/r_213")));
    await assertFails(get(ref(unverifiedDb, "resources")));
    await assertFails(get(ref(unverifiedDb, "announcements")));
    await assertFails(
      set(ref(unverifiedDb, "reminders/unverified_uid/rem_u1"), {
        id: "rem_u1",
        uid: "unverified_uid",
        title: "Bypass Attempt",
        subject: "CS",
        category: "PERSONAL",
        priority: "LOW",
        dueDate: new Date().toISOString(),
        isCompleted: false,
      })
    );
  });

  // 3. Privilege escalation & membership tampering prevented
  await test("Students/guests/unverified denied self-escalation or self-approval", async () => {
    await assertFails(update(ref(studentADb, "memberships/studentA_uid"), { role: "ADMIN" }));
    await assertFails(update(ref(guestDb, "memberships/guest_uid"), { role: "STUDENT", membershipStatus: "VERIFIED_STUDENT" }));
    await assertFails(
      update(ref(unverifiedDb, "memberships/unverified_uid"), {
        membershipStatus: "VERIFIED_STUDENT",
      })
    );
    await assertFails(
      update(ref(unverifiedDb, "memberships/unverified_uid"), {
        membershipStatus: "DEMO_APPROVED",
      })
    );
    await assertFails(
      update(ref(studentADb, "memberships/unverified_uid"), {
        membershipStatus: "VERIFIED_STUDENT",
      })
    );
  });

  await test("Administrator can approve unverified demo account & assign faculty", async () => {
    await assertSucceeds(
      update(ref(adminDb, "memberships/unverified_uid"), {
        membershipStatus: "DEMO_APPROVED",
        isDemo: true,
        updatedAt: Date.now(),
      })
    );
  });

  // 4. Personal Reminders CRUD & cross-user isolation
  await test("Student A full CRUD on own reminders; Student B denied cross-user access", async () => {
    const remRef = ref(studentADb, "reminders/studentA_uid/rem_1");
    await assertSucceeds(
      set(remRef, {
        id: "rem_1",
        uid: "studentA_uid",
        title: "Submit DSA Record",
        subject: "DSA",
        category: "LAB_SUBMISSION",
        priority: "HIGH",
        dueDate: new Date().toISOString(),
        isCompleted: false,
      })
    );
    await assertSucceeds(get(remRef));
    await assertSucceeds(update(remRef, { isCompleted: true }));

    // Student B denied reading, updating, deleting Student A reminder
    await assertFails(get(ref(studentBDb, "reminders/studentA_uid/rem_1")));
    await assertFails(update(ref(studentBDb, "reminders/studentA_uid/rem_1"), { title: "Hacked" }));
    await assertFails(remove(ref(studentBDb, "reminders/studentA_uid/rem_1")));

    // Student A deletes own reminder
    await assertSucceeds(remove(remRef));
  });

  // 5. Announcements permissions
  await test("Students denied publishing announcements; Faculty succeeds", async () => {
    const now = Date.now();
    await assertFails(
      set(ref(studentADb, "announcements/ann_bad"), {
        id: "ann_bad",
        title: "Fake Holiday",
        content: "Classes are cancelled tomorrow.",
        category: "GENERAL_NOTICES",
        authorUid: "studentA_uid",
        publishedAt: now,
      })
    );
    await assertSucceeds(
      set(ref(facultyDb, "announcements/ann_good"), {
        id: "ann_good",
        title: "Lab Submission Window",
        content: "Submit Engineering Physics records by Friday 4 PM.",
        category: "ACADEMIC",
        authorUid: "faculty_uid",
        publishedAt: now,
      })
    );
    await assertSucceeds(get(ref(studentADb, "announcements/ann_good")));
  });

  // 6. Academic Resources validation & moderation
  await test("Resources reject Base64 & self-approval; Faculty approves; owner-only delete", async () => {
    const now = Date.now();
    await assertFails(
      set(ref(studentADb, "resources/res_b64"), {
        id: "res_b64",
        title: "Base64 Blob",
        description: "Invalid inline payload",
        branch: "CS",
        semester: 3,
        subject: "DSA",
        resourceType: "CLASS_NOTES",
        fileUrl: "data:application/pdf;base64,JVBERi0xLjQ=",
        uploaderUid: "studentA_uid",
        approvalStatus: "PENDING",
        createdAt: now,
      })
    );
    await assertFails(
      set(ref(studentADb, "resources/res_self_approve"), {
        id: "res_self_approve",
        title: "Self Approved Notes",
        description: "Attempt to bypass moderation",
        branch: "CS",
        semester: 3,
        subject: "DSA",
        resourceType: "CLASS_NOTES",
        fileUrl: "/sample-resources/demo-ds-module1-trees-graphs.pdf",
        uploaderUid: "studentA_uid",
        approvalStatus: "APPROVED",
        createdAt: now,
      })
    );
    await assertSucceeds(
      set(ref(studentADb, "resources/res_ok"), {
        id: "res_ok",
        title: "DSA Trees Notes",
        description: "Clean PDF notes",
        branch: "CS",
        semester: 3,
        subject: "DSA",
        resourceType: "CLASS_NOTES",
        fileUrl: "/sample-resources/demo-ds-module1-trees-graphs.pdf",
        uploaderUid: "studentA_uid",
        approvalStatus: "PENDING",
        createdAt: now,
      })
    );
    await assertFails(remove(ref(studentBDb, "resources/res_ok")));
    await assertSucceeds(
      update(ref(facultyDb, "resources/res_ok"), {
        approvalStatus: "APPROVED",
        moderatedBy: "faculty_uid",
      })
    );
  });

  // 7. Faculty availability ownership
  await test("Only linked Faculty or Admin can update facultyAvailability", async () => {
    const payload = {
      facultyId: "fac_demo_kavya",
      status: "AVAILABLE_IN_CABIN",
      isVisible: true,
      lastUpdatedAt: Date.now(),
      updatedByUid: "studentA_uid",
    };
    await assertFails(set(ref(studentADb, "facultyAvailability/fac_demo_kavya"), payload));
    await assertSucceeds(
      set(ref(facultyDb, "facultyAvailability/fac_demo_kavya"), {
        ...payload,
        updatedByUid: "faculty_uid",
      })
    );
  });

  // 8. Lost & Found claims, invalid transitions & private messages
  await test("Lost & Found claims, private messages, and invalid transitions enforced", async () => {
    const now = Date.now();
    await assertSucceeds(
      set(ref(studentADb, "lostFound/lf_1"), {
        id: "lf_1",
        reporterUid: "studentA_uid",
        type: "LOST",
        title: "Blue ID Lanyard",
        category: "COLLEGE_ID_CARDS",
        description: "Lost near Central Library desk.",
        locationName: "Central Library",
        status: "OPEN",
        createdAt: now,
      })
    );

    // Reporter cannot claim own item
    await assertFails(
      set(ref(studentADb, "lostFoundClaims/lf_1/c_self"), {
        id: "c_self",
        itemId: "lf_1",
        claimantUid: "studentA_uid",
        message: "Self claim attempt",
        proofDetail: "My lanyard",
        status: "PENDING",
        createdAt: now,
      })
    );

    // Student B submits valid claim + claimant access + transitions OPEN -> CLAIM_PENDING
    await assertSucceeds(
      set(ref(studentBDb, "lostFoundClaims/lf_1/c_b"), {
        id: "c_b",
        itemId: "lf_1",
        claimantUid: "studentB_uid",
        message: "Found your blue lanyard at library.",
        proofDetail: "Green library slip inside sleeve",
        status: "PENDING",
        createdAt: now,
      })
    );
    await assertSucceeds(set(ref(studentBDb, "lostFoundClaimants/lf_1/studentB_uid"), true));
    await assertSucceeds(update(ref(studentBDb, "lostFound/lf_1"), { status: "CLAIM_PENDING" }));

    // Student B denied hijacking title or marking Student A's item RECOVERED
    await assertFails(update(ref(studentBDb, "lostFound/lf_1"), { status: "RECOVERED" }));
    await assertFails(update(ref(studentBDb, "lostFound/lf_1"), { title: "Hijacked Title" }));

    // Private messages: Student A & B succeed; unrelated Student C denied
    await assertSucceeds(
      set(ref(studentBDb, "messages/chat_lf_lf_1/m1"), {
        id: "m1",
        conversationId: "chat_lf_lf_1",
        senderUid: "studentB_uid",
        senderName: "Diya",
        body: "Meet at Reception at 2 PM?",
        createdAt: now,
      })
    );
    await assertSucceeds(get(ref(studentADb, "messages/chat_lf_lf_1")));
    await assertFails(get(ref(studentCDb, "messages/chat_lf_lf_1")));
    await assertFails(get(ref(studentCDb, "lostFoundClaims/lf_1/c_b")));
  });

  // 9. Atomic Hostel Assistance acceptance & private chat isolation
  await test("Hostel assistance prevents double-accept & isolates private chat", async () => {
    const now = Date.now();
    await assertSucceeds(
      set(ref(studentADb, "assistance/ast_1"), {
        id: "ast_1",
        requesterUid: "studentA_uid",
        itemName: "Practical Record Book",
        description: "200-page unruled record book needed for morning lab.",
        collectionPoint: "Main Building Reception",
        status: "OPEN",
        quantity: 2,
        createdAt: now,
      })
    );

    // Requester cannot accept own request
    await assertFails(
      update(ref(studentADb, "assistance/ast_1"), {
        status: "ACCEPTED",
        helperUid: "studentA_uid",
      })
    );

    // Helper B accepts OPEN -> ACCEPTED
    await assertSucceeds(
      update(ref(studentBDb, "assistance/ast_1"), {
        status: "ACCEPTED",
        helperUid: "studentB_uid",
      })
    );

    // Concurrent second helper (Student C) denied overwriting accepted request
    await assertFails(
      update(ref(studentCDb, "assistance/ast_1"), {
        status: "ACCEPTED",
        helperUid: "studentC_uid",
      })
    );

    // Private assistance chat allowed for A & B, denied for C
    await assertSucceeds(
      set(ref(studentBDb, "messages/chat_ast_ast_1/m1"), {
        id: "m1",
        conversationId: "chat_ast_ast_1",
        senderUid: "studentB_uid",
        senderName: "Diya",
        body: "Picking up from stationery counter now.",
        createdAt: now,
      })
    );
    await assertFails(get(ref(studentCDb, "messages/chat_ast_ast_1")));
  });

  // 10. Append-only Audit Logs & Input Validation
  await test("Audit logs append-only for Admin; invalid/oversized inputs rejected", async () => {
    const now = Date.now();
    await assertFails(
      set(ref(studentADb, "auditLogs/log_1"), {
        id: "log_1",
        actorUid: "studentA_uid",
        actorName: "Student A",
        actorRole: "STUDENT",
        action: "FAKE",
        entityType: "SYSTEM",
        entityId: "x",
        summary: "Unauthorized",
        createdAt: now,
      })
    );
    await assertSucceeds(
      set(ref(adminDb, "auditLogs/log_1"), {
        id: "log_1",
        actorUid: "admin_uid",
        actorName: "Admin",
        actorRole: "ADMIN",
        action: "APPROVE_DEMO",
        entityType: "MEMBERSHIP",
        entityId: "unverified_uid",
        summary: "Approved synthetic demo account",
        createdAt: now,
      })
    );
    // Audit log cannot be overwritten or deleted even by Admin
    await assertFails(update(ref(adminDb, "auditLogs/log_1"), { summary: "Tampered" }));
    await assertFails(remove(ref(adminDb, "auditLogs/log_1")));

    // Oversized title & invalid quantity rejected
    await assertFails(
      set(ref(studentADb, "assistance/ast_bad_qty"), {
        id: "ast_bad_qty",
        requesterUid: "studentA_uid",
        itemName: "Pens",
        description: "Too many pens requested",
        collectionPoint: "Food Court",
        status: "OPEN",
        quantity: 99,
        createdAt: now,
      })
    );
    await assertFails(
      set(ref(studentADb, "reminders/studentA_uid/rem_big"), {
        id: "rem_big",
        uid: "studentA_uid",
        title: "X".repeat(250),
        subject: "CS",
        category: "PERSONAL",
        priority: "LOW",
        dueDate: new Date().toISOString(),
        isCompleted: false,
      })
    );
  });

  // 11. Regression tests: suspended reactivation, resource download inflation & claimant field lock
  await test("Regression: suspended self-reactivation, download inflation & claimant tampering denied", async () => {
    const now = Date.now();
    // Seed suspended account cleanly as admin
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.database();
      await set(ref(db, "memberships/suspended_uid"), {
        uid: "suspended_uid",
        email: "suspended.cs24@sahyadri.edu.in",
        usn: "4SF24CS777",
        role: "STUDENT",
        membershipStatus: "SUSPENDED",
        isDemo: false,
        createdAt: now - 1000,
        updatedAt: now - 1000,
      });
    });
    const suspendedDb = testEnv
      .authenticatedContext("suspended_uid", {
        email: "suspended.cs24@sahyadri.edu.in",
        email_verified: true,
      })
      .database();
    await assertFails(
      update(ref(suspendedDb, "memberships/suspended_uid"), {
        membershipStatus: "VERIFIED_STUDENT",
        updatedAt: now,
      })
    );

    // Resource download counter cannot be forged by student on create/edit; +1 increment allowed
    await assertFails(
      set(ref(studentADb, "resources/res_dl_forged"), {
        id: "res_dl_forged",
        title: "Forged Downloads",
        description: "Attempting forged download counter",
        branch: "CS",
        semester: 3,
        subject: "DSA",
        resourceType: "CLASS_NOTES",
        fileUrl: "/sample-resources/demo-ds-module1-trees-graphs.pdf",
        uploaderUid: "studentA_uid",
        approvalStatus: "PENDING",
        downloads: 500,
        createdAt: now,
      })
    );
    await assertFails(update(ref(studentADb, "resources/res_ok"), { downloads: 99 }));
    await assertSucceeds(set(ref(studentBDb, "resources/res_ok/downloads"), 1));
    await assertSucceeds(set(ref(studentBDb, "resources/res_ok/downloads"), 2));
    await assertFails(set(ref(studentBDb, "resources/res_ok/downloads"), 10));

    // Non-reporter claimant cannot rewrite Lost & Found description during claim
    await assertSucceeds(
      set(ref(studentADb, "lostFound/lf_2"), {
        id: "lf_2",
        reporterUid: "studentA_uid",
        type: "FOUND",
        title: "Lab Keychain",
        category: "OTHER",
        description: "Silver keychain found outside Room 213.",
        locationName: "Room 213",
        status: "OPEN",
        createdAt: now,
      })
    );
    await assertFails(
      update(ref(studentBDb, "lostFound/lf_2"), {
        status: "CLAIM_PENDING",
        description: "Tampered description by claimant",
      })
    );
  });

  console.log(`\nALL_EMULATOR_SECURITY_TESTS_PASSED (${passed}/${passed} test groups).`);
} finally {
  await testEnv.cleanup();
}
