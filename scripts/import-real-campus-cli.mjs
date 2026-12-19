import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REAL_BUILDINGS, REAL_CAMPUS_CONFLICTS, REAL_DATA_SOURCE_DOC, REAL_DEPARTMENTS, REAL_FACULTY, REAL_FLOORS, REAL_LABS, REAL_NAV_EDGES, REAL_NAV_NODES, REAL_ROOMS, getRealCampusSummary, } from "../src/lib/real-campus-data.js";
const PROJECT_ID = "campusmate-sprint-2";
const ADMIN_ACTOR = {
    uid: process.env.CAMPUSMATE_ADMIN_UID || "cli-operator",
    name: process.env.CAMPUSMATE_ADMIN_NAME || "Administrator (CLI Operator)",
    role: "ADMIN",
};
function getFirebaseEnv() {
    const xdg = process.env.XDG_CONFIG_HOME || path.join(os.tmpdir(), "cm-xdg");
    return {
        ...process.env,
        XDG_CONFIG_HOME: xdg,
    };
}
function runFirebase(args) {
    const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
    const out = execFileSync(cmd, ["firebase", ...args, "--project", PROJECT_ID], {
        env: getFirebaseEnv(),
        encoding: "utf8",
        shell: process.platform === "win32",
        maxBuffer: 25 * 1024 * 1024,
    });
    return out;
}
function dbGet(rtdbPath) {
    const tmpOut = path.join(os.tmpdir(), `cm-get-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    try {
        runFirebase(["database:get", rtdbPath, "--output", tmpOut]);
        const raw = fs.readFileSync(tmpOut, "utf8").trim();
        if (!raw || raw === "null")
            return null;
        return JSON.parse(raw);
    }
    finally {
        fs.rmSync(tmpOut, { force: true });
    }
}
function dbSet(rtdbPath, payload) {
    const tmpIn = path.join(os.tmpdir(), `cm-set-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    try {
        fs.writeFileSync(tmpIn, JSON.stringify(payload), "utf8");
        runFirebase(["database:set", rtdbPath, tmpIn, "--force"]);
    }
    finally {
        fs.rmSync(tmpIn, { force: true });
    }
}
function dbUpdate(rtdbPath, payload) {
    const tmpIn = path.join(os.tmpdir(), `cm-upd-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    try {
        fs.writeFileSync(tmpIn, JSON.stringify(payload), "utf8");
        runFirebase(["database:update", rtdbPath, tmpIn, "--force"]);
    }
    finally {
        fs.rmSync(tmpIn, { force: true });
    }
}
async function main() {
    const apply = process.argv.includes("--apply");
    const summary = getRealCampusSummary();
    const [existingCampus, existingFacultyRaw, existingUsers, existingMemberships] = [
        dbGet("/campus"),
        dbGet("/faculty") || {},
        dbGet("/users") || {},
        dbGet("/memberships") || {},
    ];
    // Verify the operator Admin UID actually holds ADMIN role in live RTDB memberships
    const adminMembership = existingMemberships[ADMIN_ACTOR.uid];
    if (!adminMembership || adminMembership.role !== "ADMIN") {
        throw new Error(`Authorization check failed: ${ADMIN_ACTOR.uid} is not ADMIN in live /memberships.`);
    }
    const existingRooms = existingCampus?.rooms || {};
    let newRooms = 0;
    let updatedRooms = 0;
    for (const id of Object.keys(REAL_ROOMS)) {
        if (existingRooms[id])
            updatedRooms += 1;
        else
            newRooms += 1;
    }
    let newFaculty = 0;
    let duplicateFacultySkipped = 0;
    for (const id of Object.keys(REAL_FACULTY)) {
        if (existingFacultyRaw[id])
            duplicateFacultySkipped += 1;
        else
            newFaculty += 1;
    }
    const preview = {
        mode: apply ? "APPLY" : "DRY_RUN",
        projectId: PROJECT_ID,
        sourceDocument: REAL_DATA_SOURCE_DOC,
        adminActorUid: ADMIN_ACTOR.uid,
        existingUsers: Object.keys(existingUsers).length,
        existingMemberships: Object.keys(existingMemberships).length,
        existingCampusRooms: Object.keys(existingRooms).length,
        existingFacultyCount: Object.keys(existingFacultyRaw).length,
        newRooms,
        updatedRooms,
        newFaculty,
        duplicateFacultySkipped,
        targetCounts: summary,
    };
    console.log("IMPORT_PREVIEW:", JSON.stringify(preview, null, 2));
    if (!apply) {
        console.log("DRY_RUN_COMPLETE: No live database writes performed.");
        return;
    }
    const now = Date.now();
    const alreadyReal = existingCampus?.meta?.dataOrigin === "REAL_PDF";
    const rollbackSnapshot = alreadyReal && existingCampus?.rollbackSnapshot
        ? existingCampus.rollbackSnapshot
        : existingCampus
            ? {
                savedAt: now,
                savedBy: ADMIN_ACTOR.uid,
                campus: {
                    buildings: existingCampus.buildings ?? null,
                    floors: existingCampus.floors ?? null,
                    rooms: existingCampus.rooms ?? null,
                    laboratories: existingCampus.laboratories ?? null,
                    departments: existingCampus.departments ?? null,
                    conflicts: existingCampus.conflicts ?? null,
                    navigationGraph: existingCampus.navigationGraph ?? null,
                    meta: existingCampus.meta ?? null,
                },
                facultyIdsWritten: Object.keys(REAL_FACULTY),
            }
            : null;
    const prevConflicts = existingCampus?.conflicts || {};
    const mergedConflicts = {};
    for (const [id, c] of Object.entries(REAL_CAMPUS_CONFLICTS)) {
        const prev = prevConflicts[id];
        mergedConflicts[id] = prev && prev.status === "RESOLVED" ? prev : c;
    }
    // Merge faculty patch (never overwrites unrelated demo faculty or existing linkedUid/cabins)
    const facultyPatch = {};
    for (const [id, rec] of Object.entries(REAL_FACULTY)) {
        const prev = existingFacultyRaw[id];
        facultyPatch[id] = prev
            ? {
                ...rec,
                linkedUid: prev.linkedUid ?? null,
                cabinNumber: prev.cabinNumber ?? rec.cabinNumber,
                consultationHours: prev.consultationHours ?? rec.consultationHours,
                officialEmail: prev.officialEmail ?? rec.officialEmail,
            }
            : rec;
    }
    dbSet("/campus", {
        buildings: REAL_BUILDINGS,
        floors: REAL_FLOORS,
        rooms: REAL_ROOMS,
        laboratories: REAL_LABS,
        departments: REAL_DEPARTMENTS,
        conflicts: mergedConflicts,
        navigationGraph: {
            nodes: REAL_NAV_NODES,
            edges: REAL_NAV_EDGES,
        },
        meta: {
            dataOrigin: "REAL_PDF",
            sourceDocument: REAL_DATA_SOURCE_DOC,
            importedAt: now,
            importedBy: ADMIN_ACTOR.uid,
        },
        rollbackSnapshot,
    });
    dbUpdate("/faculty", facultyPatch);
    const auditId = `audit_real_import_${now}`;
    dbSet(`/auditLogs/${auditId}`, {
        id: auditId,
        actorUid: ADMIN_ACTOR.uid,
        actorName: ADMIN_ACTOR.name,
        actorRole: ADMIN_ACTOR.role,
        action: "IMPORT_REAL_CAMPUS_DATA",
        entityType: "SYSTEM",
        entityId: "real_sahyadri_pdf_import",
        summary: `Imported real Sahyadri dataset (${summary.buildings} buildings, ${summary.floors} floors, ${summary.rooms} rooms, ${summary.laboratories} labs, ${summary.teachingAndLeadershipFaculty} faculty, ${summary.supportingStaff} supporting staff, ${summary.navNodes} nodes, ${summary.navEdges} edges, ${summary.conflicts} conflicts).`,
        createdAt: now,
    });
    console.log("IMPORT_APPLIED_SUCCESSFULLY:", auditId);
}
main().catch((err) => {
    console.error("IMPORT_CLI_FAILED:", err);
    process.exit(1);
});
