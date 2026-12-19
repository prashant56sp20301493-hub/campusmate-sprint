/**
 * Trusted server-side role provisioning helper (Firebase Admin SDK).
 * Requires:
 *   1. `npm install firebase-admin` (or run in a separate admin ops folder)
 *   2. Server-only credentials in env:
 *        FIREBASE_ADMIN_PROJECT_ID
 *        FIREBASE_ADMIN_CLIENT_EMAIL
 *        FIREBASE_ADMIN_PRIVATE_KEY
 *      OR GOOGLE_APPLICATION_CREDENTIALS pointing to a Git-ignored service-account JSON.
 *
 * Usage:
 *   node scripts/set-firebase-role.mjs <uid> <ADMIN|FACULTY|STUDENT> [DEMO_APPROVED|VERIFIED_STUDENT|STAFF]
 */
import fs from "fs";

function loadEnvLocal() {
  if (!fs.existsSync(".env.local")) return;
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
    }
  }
}

loadEnvLocal();

const [, , uid, role, statusArg] = process.argv;
if (!uid || !["ADMIN", "FACULTY", "STUDENT"].includes(role || "")) {
  console.error("Usage: node scripts/set-firebase-role.mjs <uid> <ADMIN|FACULTY|STUDENT> [membershipStatus]");
  process.exit(1);
}

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
const databaseURL = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;

if (!projectId || !databaseURL || (!process.env.GOOGLE_APPLICATION_CREDENTIALS && (!clientEmail || !privateKey))) {
  console.error("Missing Firebase Admin credentials. Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_ADMIN_* in .env.local.");
  process.exit(1);
}

let appMod, authMod, dbMod;
try {
  appMod = await import("firebase-admin/app");
  authMod = await import("firebase-admin/auth");
  dbMod = await import("firebase-admin/database");
} catch {
  console.error("firebase-admin is not installed. Run `npm install --no-save firebase-admin` in an admin shell first.");
  process.exit(1);
}

function resolveCredential() {
  const gacPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (gacPath) {
    const raw = fs.readFileSync(gacPath, "utf8").replace(/^\uFEFF/, "").trim();
    const parsed = JSON.parse(raw);
    return appMod.cert(parsed);
  }
  return appMod.cert({ projectId, clientEmail, privateKey });
}

const app =
  appMod.getApps().length > 0
    ? appMod.getApp()
    : appMod.initializeApp({
        credential: resolveCredential(),
        databaseURL,
      });

const auth = authMod.getAuth(app);
const db = dbMod.getDatabase(app);

const membershipStatus =
  statusArg || (role === "STUDENT" ? "VERIFIED_STUDENT" : "STAFF");
const now = Date.now();

const userRecord = await auth.getUser(uid);
const memRef = db.ref(`memberships/${uid}`);
const userRef = db.ref(`users/${uid}`);
const [existingMemSnap, existingUserSnap] = await Promise.all([memRef.get(), userRef.get()]);
const existingMem = existingMemSnap.exists() ? existingMemSnap.val() : null;

await auth.setCustomUserClaims(uid, { role });

if (!existingUserSnap.exists()) {
  await userRef.set({
    uid,
    email: (userRecord.email || "").toLowerCase(),
    fullName:
      userRecord.displayName ||
      (role === "ADMIN" ? "Campusmate Administrator" : "Campusmate Staff"),
    usn: role === "ADMIN" ? "ADMIN001" : "FAC001",
    branch: "CS",
    admissionYear: new Date().getFullYear(),
    semester: 1,
    studentType: "DAY_SCHOLAR",
    hostelBlock: null,
    bio: null,
    notifyAnnouncements: true,
    notifyDeadlines: true,
    notifyAssistance: true,
    notifyLostFound: true,
    hideContactDetails: true,
    createdAt: now,
    updatedAt: now,
  });
}

await memRef.update({
  uid,
  email: existingMem?.email || (userRecord.email || "").toLowerCase(),
  usn: existingMem?.usn ?? (role === "ADMIN" ? "ADMIN001" : ""),
  role,
  membershipStatus,
  isDemo: existingMem?.isDemo ?? false,
  approvedBy: "cli-operator",
  createdAt: existingMem?.createdAt ?? now,
  updatedAt: now,
});

const verifiedUser = await auth.getUser(uid);
console.log(
  `Updated Firebase custom claim & RTDB membership for ${uid}: claimRole=${verifiedUser.customClaims?.role}, status=${membershipStatus}, emailVerified=${verifiedUser.emailVerified}`
);
await appMod.deleteApp(app);
process.exit(0);
