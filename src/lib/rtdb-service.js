import { get, onValue, orderByChild, push, query, ref, remove, runTransaction, set, update, equalTo, limitToLast, } from "firebase/database";
import { firebaseDb } from "@/lib/firebase";
import { validateAssistanceItemName } from "@/lib/validators";
import { validateAdminMembershipUpdate } from "@/lib/rbac-policy";
import { assertValidRecordKey, validateReminderCreate, validateReminderUpdate } from "@/lib/rtdb-validators";
import { createSyntheticDemoDataset, createSyntheticFacultyAvailability, SYNTHETIC_BUILDINGS, SYNTHETIC_FACULTY, SYNTHETIC_FLOORS, SYNTHETIC_LABS, SYNTHETIC_NAV_EDGES, SYNTHETIC_NAV_NODES, SYNTHETIC_ROOMS, } from "@/lib/synthetic-campus-data";
import { REAL_BUILDINGS, REAL_CAMPUS_CONFLICTS, REAL_DATA_SOURCE_DOC, REAL_DEPARTMENTS, REAL_FACULTY, REAL_FLOORS, REAL_LABS, REAL_NAV_EDGES, REAL_NAV_NODES, REAL_ROOMS, getRealCampusSummary, } from "@/lib/real-campus-data";
function mapSnapshotRecord(val) {
    if (!val || typeof val !== "object")
        return [];
    return Object.entries(val).map(([key, item]) => ({
        ...item,
        id: item.id || key,
    }));
}
export function isPermissionDeniedError(err) {
    const msg = err instanceof Error ? err.message : String(err || "");
    return msg.toLowerCase().includes("permission_denied") || msg.toLowerCase().includes("permission denied");
}
export function formatRtdbError(err, fallback = "Database operation failed.") {
    if (isPermissionDeniedError(err)) {
        return "Firebase Realtime Database access denied by security rules. Ensure database.rules.json is published and your account has permission.";
    }
    return err instanceof Error && err.message ? err.message : fallback;
}
export function validateSafeExternalOrBundledUrl(url) {
    const trimmed = url.trim();
    if (!trimmed)
        return "A valid resource URL or bundled sample PDF path is required.";
    if (trimmed.startsWith("data:")) {
        return "Base64 data URLs are not permitted in Firebase Realtime Database. Use an https:// link or bundled sample PDF.";
    }
    if (trimmed.startsWith("/sample-resources/")) {
        return null;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "https:") {
            return "External file URLs must use https://.";
        }
        return null;
    }
    catch {
        return "Enter a valid https:// URL or select a bundled sample PDF.";
    }
}
// ---------------------------------------------------------------------------
// 1. User Profiles & Protected Memberships
// ---------------------------------------------------------------------------
export async function getUserProfileAndMembership(uid) {
    const [userSnap, memSnap] = await Promise.all([
        get(ref(firebaseDb, `users/${uid}`)),
        get(ref(firebaseDb, `memberships/${uid}`)),
    ]);
    return {
        profile: userSnap.exists() ? userSnap.val() : null,
        membership: memSnap.exists() ? memSnap.val() : null,
    };
}
export async function createOrUpdateUserProfile(uid, profile, existingCreatedAt) {
    const now = Date.now();
    const payload = {
        ...profile,
        uid,
        createdAt: existingCreatedAt || now,
        updatedAt: now,
    };
    await set(ref(firebaseDb, `users/${uid}`), payload);
    return payload;
}
export async function updateEditableUserProfile(uid, patch) {
    await update(ref(firebaseDb, `users/${uid}`), {
        ...patch,
        updatedAt: Date.now(),
    });
}
export async function createInitialMembership(params) {
    const now = Date.now();
    const existing = await get(ref(firebaseDb, `memberships/${params.uid}`));
    if (existing.exists()) {
        return existing.val();
    }
    const record = {
        uid: params.uid,
        email: params.email.toLowerCase(),
        usn: params.usn.toUpperCase(),
        role: params.role,
        membershipStatus: params.membershipStatus,
        isDemo: Boolean(params.isDemo),
        linkedFacultyId: null,
        approvedBy: null,
        createdAt: now,
        updatedAt: now,
    };
    await set(ref(firebaseDb, `memberships/${params.uid}`), record);
    return record;
}
export async function listAllUsersAndMemberships() {
    const [memSnap, usersSnap] = await Promise.all([
        get(ref(firebaseDb, "memberships")),
        get(ref(firebaseDb, "users")),
    ]);
    const memberships = memSnap.exists()
        ? Object.values(memSnap.val())
        : [];
    const usersMap = usersSnap.exists()
        ? usersSnap.val()
        : {};
    return memberships
        .map((m) => ({ profile: usersMap[m.uid] ?? null, membership: m }))
        .sort((a, b) => b.membership.createdAt - a.membership.createdAt);
}
export async function adminUpdateMembership(actor, targetUid, patch) {
    const validationError = validateAdminMembershipUpdate(actor, targetUid, patch);
    if (validationError) {
        throw new Error(validationError);
    }
    const cleanTargetUid = String(targetUid).trim();
    await update(ref(firebaseDb, `memberships/${cleanTargetUid}`), {
        ...patch,
        approvedBy: actor.uid,
        updatedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "UPDATE_MEMBERSHIP",
        entityType: "MEMBERSHIP",
        entityId: targetUid,
        summary: `Updated role/status for ${targetUid}: ${JSON.stringify(patch)}`,
    });
}
// ---------------------------------------------------------------------------
// 2. Personal Reminders (Strict $uid Isolation, Real-Time CRUD)
// ---------------------------------------------------------------------------
export function subscribeUserReminders(uid, onData, onError) {
    const qRef = query(ref(firebaseDb, `reminders/${uid}`), orderByChild("dueDate"));
    return onValue(qRef, (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => {
            if (a.isCompleted !== b.isCompleted)
                return a.isCompleted ? 1 : -1;
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });
        onData(list);
    }, onError);
}
export async function createReminder(uid, input) {
    const validated = validateReminderCreate(uid, input);
    const listRef = ref(firebaseDb, `reminders/${validated.uid}`);
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        uid: validated.uid,
        title: validated.title,
        subject: validated.subject,
        description: validated.description,
        category: input.category,
        priority: input.priority,
        dueDate: validated.dueDateIso,
        isCompleted: false,
        completedAt: null,
        isDemo: Boolean(input.isDemo),
        createdAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    return record;
}
export async function updateReminder(uid, reminderId, patch) {
    const { uid: cleanUid, reminderId: cleanId, sanitized } = validateReminderUpdate(uid, reminderId, patch);
    const payload = {
        ...sanitized,
        updatedAt: Date.now(),
    };
    await update(ref(firebaseDb, `reminders/${cleanUid}/${cleanId}`), payload);
}
export async function deleteReminder(uid, reminderId) {
    const cleanUid = assertValidRecordKey(uid, "User UID");
    const cleanId = assertValidRecordKey(reminderId, "Reminder ID");
    await remove(ref(firebaseDb, `reminders/${cleanUid}/${cleanId}`));
}
// ---------------------------------------------------------------------------
// 3. Academic Resources + Bookmarks + Faculty Approval
// ---------------------------------------------------------------------------
export function subscribeResources(onData, onError) {
    const qRef = query(ref(firebaseDb, "resources"), orderByChild("createdAt"), limitToLast(200));
    return onValue(qRef, (snap) => {
        const items = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(items);
    }, onError);
}
export function subscribeUserResourceBookmarks(uid, onData, onError) {
    return onValue(ref(firebaseDb, `userResources/${uid}/bookmarks`), (snap) => {
        const val = snap.val();
        const setIds = new Set();
        if (val) {
            for (const [k, v] of Object.entries(val)) {
                if (v)
                    setIds.add(k);
            }
        }
        onData(setIds);
    }, onError);
}
export async function createAcademicResource(uploader, input) {
    const urlError = validateSafeExternalOrBundledUrl(input.fileUrl);
    if (urlError)
        throw new Error(urlError);
    const listRef = ref(firebaseDb, "resources");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const isStaff = uploader.role === "FACULTY" || uploader.role === "ADMIN";
    const record = {
        id,
        title: input.title.trim(),
        description: input.description.trim() || `${input.subject.trim()} study material`,
        branch: input.branch.trim().toUpperCase(),
        semester: input.semester,
        subject: input.subject.trim(),
        subjectCode: input.subjectCode?.trim() || null,
        resourceType: input.resourceType,
        fileUrl: input.fileUrl.trim(),
        fileName: input.fileName.trim() || "resource.pdf",
        mimeType: input.mimeType || "application/pdf",
        fileSize: input.fileSize || 0,
        downloads: 0,
        uploaderUid: uploader.uid,
        uploaderName: uploader.name,
        uploaderRole: uploader.role,
        approvalStatus: isStaff ? "APPROVED" : "PENDING",
        moderationNote: isStaff ? "Auto-approved on staff upload." : null,
        moderatedBy: isStaff ? uploader.uid : null,
        isDemo: Boolean(uploader.isDemo),
        createdAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    await set(ref(firebaseDb, `userResources/${uploader.uid}/uploads/${id}`), true);
    return record;
}
export async function updateAcademicResource(resourceId, patch) {
    if (patch.fileUrl !== undefined) {
        const err = validateSafeExternalOrBundledUrl(patch.fileUrl);
        if (err)
            throw new Error(err);
    }
    await update(ref(firebaseDb, `resources/${resourceId}`), {
        ...patch,
        updatedAt: Date.now(),
    });
}
export async function moderateAcademicResource(actor, resourceId, approvalStatus, moderationNote) {
    await update(ref(firebaseDb, `resources/${resourceId}`), {
        approvalStatus,
        moderationNote: moderationNote?.trim() || null,
        moderatedBy: actor.uid,
        updatedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: `RESOURCE_${approvalStatus}`,
        entityType: "RESOURCE",
        entityId: resourceId,
        summary: `Set resource ${resourceId} to ${approvalStatus}`,
    });
}
export async function deleteAcademicResource(uid, resourceId) {
    await remove(ref(firebaseDb, `resources/${resourceId}`));
    await remove(ref(firebaseDb, `userResources/${uid}/uploads/${resourceId}`)).catch(() => { });
}
export async function toggleResourceBookmark(uid, resourceId, currentlyBookmarked) {
    const bmRef = ref(firebaseDb, `userResources/${uid}/bookmarks/${resourceId}`);
    if (currentlyBookmarked) {
        await remove(bmRef);
        return false;
    }
    await set(bmRef, true);
    return true;
}
export async function incrementResourceDownloads(resourceId) {
    const dlRef = ref(firebaseDb, `resources/${resourceId}/downloads`);
    await runTransaction(dlRef, (current) => (typeof current === "number" ? current + 1 : 1));
}
// ---------------------------------------------------------------------------
// 4. Announcements & Read Tracking
// ---------------------------------------------------------------------------
export function subscribeAnnouncements(onData, onError) {
    const qRef = query(ref(firebaseDb, "announcements"), orderByChild("publishedAt"), limitToLast(100));
    return onValue(qRef, (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => {
            if (a.isPinned !== b.isPinned)
                return a.isPinned ? -1 : 1;
            return b.publishedAt - a.publishedAt;
        });
        onData(list);
    }, onError);
}
export function subscribeAnnouncementReads(uid, onData, onError) {
    return onValue(ref(firebaseDb, `announcementReads/${uid}`), (snap) => {
        const val = snap.val();
        const setIds = new Set();
        if (val) {
            for (const [k, v] of Object.entries(val)) {
                if (v)
                    setIds.add(k);
            }
        }
        onData(setIds);
    }, onError);
}
export async function createAnnouncement(author, input) {
    const listRef = ref(firebaseDb, "announcements");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        title: input.title.trim(),
        content: input.content.trim(),
        category: input.category,
        department: input.department.trim() || "ALL",
        isPinned: Boolean(input.isPinned),
        authorUid: author.uid,
        authorName: author.name,
        authorRole: author.role,
        isDemo: Boolean(author.isDemo),
        publishedAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    await markAnnouncementRead(author.uid, id);
    await appendAuditLog({
        actorUid: author.uid,
        actorName: author.name,
        actorRole: author.role,
        action: "CREATE_ANNOUNCEMENT",
        entityType: "ANNOUNCEMENT",
        entityId: id,
        summary: `Published announcement: ${record.title}`,
    });
    return record;
}
export async function updateAnnouncement(announcementId, patch) {
    await update(ref(firebaseDb, `announcements/${announcementId}`), {
        ...patch,
        updatedAt: Date.now(),
    });
}
export async function deleteAnnouncement(actor, announcementId) {
    await remove(ref(firebaseDb, `announcements/${announcementId}`));
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "DELETE_ANNOUNCEMENT",
        entityType: "ANNOUNCEMENT",
        entityId: announcementId,
        summary: `Deleted announcement ${announcementId}`,
    });
}
export async function markAnnouncementRead(uid, announcementId) {
    await set(ref(firebaseDb, `announcementReads/${uid}/${announcementId}`), true);
}
// ---------------------------------------------------------------------------
// 5. Lost & Found + Atomic Claims + Private Messages
// ---------------------------------------------------------------------------
export function subscribeLostFoundItems(onData, onError) {
    const qRef = query(ref(firebaseDb, "lostFound"), orderByChild("createdAt"), limitToLast(150));
    return onValue(qRef, (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
export async function createLostFoundItem(reporter, input) {
    if (input.photoUrl) {
        const err = validateSafeExternalOrBundledUrl(input.photoUrl);
        if (err)
            throw new Error(err);
    }
    const sanitizedContact = reporter.hideContactDetails !== false
        ? input.preferredContact.replace(/\b\d{10}\b/g, "[Hidden Phone — Use In-App Chat]")
        : input.preferredContact;
    const listRef = ref(firebaseDb, "lostFound");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        reporterUid: reporter.uid,
        reporterName: reporter.name,
        reporterRole: reporter.role,
        type: input.type,
        title: input.title.trim(),
        category: input.category,
        description: input.description.trim(),
        photoUrl: input.photoUrl?.trim() || null,
        locationName: input.locationName.trim(),
        incidentDate: input.incidentDate || new Date().toISOString().slice(0, 10),
        preferredContact: sanitizedContact.trim() || "Campusmate In-App Chat",
        status: "OPEN",
        resolvedNote: null,
        isDemo: Boolean(reporter.isDemo),
        createdAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    return record;
}
export function subscribeItemClaims(itemId, onData, onError) {
    return onValue(ref(firebaseDb, `lostFoundClaims/${itemId}`), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
export async function submitLostFoundClaim(claimant, item, input) {
    if (item.reporterUid === claimant.uid) {
        throw new Error("You cannot submit a claim on your own Lost & Found post.");
    }
    const claimListRef = ref(firebaseDb, `lostFoundClaims/${item.id}`);
    const claimRef = push(claimListRef);
    const id = claimRef.key;
    const now = Date.now();
    const claim = {
        id,
        itemId: item.id,
        claimantUid: claimant.uid,
        claimantName: claimant.name,
        message: input.message.trim(),
        proofDetail: input.proofDetail.trim(),
        status: "PENDING",
        isDemo: Boolean(claimant.isDemo || item.isDemo),
        createdAt: now,
        updatedAt: now,
    };
    await set(claimRef, claim);
    await set(ref(firebaseDb, `lostFoundClaimants/${item.id}/${claimant.uid}`), true);
    await runTransaction(ref(firebaseDb, `lostFound/${item.id}`), (current) => {
        if (!current || typeof current !== "object")
            return current;
        if (current.status === "OPEN") {
            return { ...current, status: "CLAIM_PENDING", updatedAt: Date.now() };
        }
        return current;
    });
    await createNotification(item.reporterUid, {
        title: "New Lost & Found Claim",
        message: `${claimant.name} submitted a claim for "${item.title}".`,
        link: "/lost-found",
        type: "LOST_FOUND",
        isDemo: item.isDemo,
    }).catch(() => { });
    return claim;
}
export async function confirmLostFoundRecovery(itemId, resolvedNote) {
    const result = await runTransaction(ref(firebaseDb, `lostFound/${itemId}`), (current) => {
        if (!current || typeof current !== "object")
            return current;
        if (current.status === "RECOVERED")
            return;
        return {
            ...current,
            status: "RECOVERED",
            resolvedNote: resolvedNote.trim() || "Item recovered and confirmed.",
            updatedAt: Date.now(),
        };
    });
    if (!result.committed) {
        throw new Error("Item is already marked as recovered or unavailable.");
    }
}
export async function deleteLostFoundItem(itemId) {
    await remove(ref(firebaseDb, `lostFound/${itemId}`));
}
// ---------------------------------------------------------------------------
// 6. Private Messages (Lost & Found + Assistance)
// ---------------------------------------------------------------------------
export function subscribeConversationMessages(conversationId, onData, onError) {
    return onValue(query(ref(firebaseDb, `messages/${conversationId}`), orderByChild("createdAt"), limitToLast(100)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => a.createdAt - b.createdAt);
        onData(list);
    }, onError);
}
export async function sendConversationMessage(conversationId, sender, body) {
    const listRef = ref(firebaseDb, `messages/${conversationId}`);
    const msgRef = push(listRef);
    const id = msgRef.key;
    const record = {
        id,
        conversationId,
        senderUid: sender.uid,
        senderName: sender.name,
        body: body.trim(),
        isDemo: Boolean(sender.isDemo),
        createdAt: Date.now(),
    };
    await set(msgRef, record);
    return record;
}
export async function fetchCampusCatalog() {
    const snap = await get(ref(firebaseDb, "campus"));
    if (!snap.exists()) {
        return {
            buildings: [],
            floors: [],
            rooms: [],
            laboratories: [],
            departments: [],
            conflicts: [],
            navNodes: [],
            navEdges: [],
            meta: null,
        };
    }
    const val = snap.val();
    return {
        buildings: mapSnapshotRecord(val.buildings).sort((a, b) => (a.legendNumber ?? 99) - (b.legendNumber ?? 99)),
        floors: mapSnapshotRecord(val.floors).sort((a, b) => a.level - b.level),
        rooms: mapSnapshotRecord(val.rooms).sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true })),
        laboratories: mapSnapshotRecord(val.laboratories).sort((a, b) => a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true })),
        departments: mapSnapshotRecord(val.departments).sort((a, b) => a.code.localeCompare(b.code)),
        conflicts: mapSnapshotRecord(val.conflicts).sort((a, b) => a.status === b.status ? a.id.localeCompare(b.id) : a.status === "OPEN" ? -1 : 1),
        navNodes: mapSnapshotRecord(val.navigationGraph?.nodes),
        navEdges: mapSnapshotRecord(val.navigationGraph?.edges),
        meta: val.meta ? { ...val.meta, hasRollbackSnapshot: Boolean(val.rollbackSnapshot) } : null,
    };
}
export async function adminVerifyOrUpdateRoom(actor, roomId, patch) {
    await update(ref(firebaseDb, `campus/rooms/${roomId}`), patch);
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "UPDATE_CAMPUS_ROOM",
        entityType: "ROOM",
        entityId: roomId,
        summary: `Updated room ${roomId}: ${JSON.stringify(patch)}`,
    });
}
// ---------------------------------------------------------------------------
// 8. Faculty Directory & Live Availability
// ---------------------------------------------------------------------------
export function subscribeFacultyDirectory(onData, onError) {
    let facList = [];
    let availMap = {};
    const emit = () => {
        const now = Date.now();
        const merged = facList
            .map((f) => {
            const rawAvail = availMap[f.id] ?? null;
            if (!rawAvail)
                return { ...f, availability: null };
            if (!rawAvail.isVisible) {
                return {
                    ...f,
                    availability: {
                        ...rawAvail,
                        status: "UNKNOWN",
                        customNote: "Availability visibility turned off by faculty.",
                        currentLocation: null,
                    },
                };
            }
            if (rawAvail.expiresAt && rawAvail.expiresAt < now && rawAvail.status !== "UNKNOWN") {
                return {
                    ...f,
                    availability: {
                        ...rawAvail,
                        status: "UNKNOWN",
                        customNote: "Previous status expired automatically.",
                    },
                };
            }
            return { ...f, availability: rawAvail };
        })
            .sort((a, b) => a.fullName.localeCompare(b.fullName));
        onData(merged);
    };
    const unsubFac = onValue(ref(firebaseDb, "faculty"), (snap) => {
        facList = mapSnapshotRecord(snap.val());
        emit();
    }, onError);
    const unsubAvail = onValue(ref(firebaseDb, "facultyAvailability"), (snap) => {
        availMap = snap.val() || {};
        emit();
    }, onError);
    return () => {
        unsubFac();
        unsubAvail();
    };
}
export async function updateFacultyAvailability(actorUid, facultyId, input) {
    const now = Date.now();
    const payload = {
        facultyId,
        status: input.status,
        customNote: input.customNote?.trim() || null,
        currentLocation: input.currentLocation?.trim() || null,
        consultationHours: input.consultationHours?.trim() || null,
        isVisible: input.isVisible,
        expiresAt: input.expiresInMinutes && input.expiresInMinutes > 0
            ? now + input.expiresInMinutes * 60 * 1000
            : null,
        lastUpdatedAt: now,
        updatedByUid: actorUid,
    };
    await set(ref(firebaseDb, `facultyAvailability/${facultyId}`), payload);
}
export async function adminUpdateFacultyRecord(actor, facultyId, patch) {
    await update(ref(firebaseDb, `faculty/${facultyId}`), patch);
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "UPDATE_FACULTY",
        entityType: "FACULTY",
        entityId: facultyId,
        summary: `Updated faculty ${facultyId}: ${JSON.stringify(patch)}`,
    });
}
export async function adminLinkFacultyUid(actor, facultyId, targetUid, facultyName, targetEmail) {
    if (actor.role !== "ADMIN" || actor.membershipStatus === "SUSPENDED") {
        throw new Error("Only an active Administrator can link faculty accounts.");
    }
    const cleanFacultyId = String(facultyId || "").trim();
    if (!cleanFacultyId)
        throw new Error("Select a valid faculty directory record to link.");
    const cleanUid = String(targetUid || "").trim();
    if (!cleanUid)
        throw new Error("Select a valid Firebase user account to link.");
    const facSnap = await get(ref(firebaseDb, "faculty"));
    const allFaculty = facSnap.exists() ? facSnap.val() || {} : {};
    for (const [id, rec] of Object.entries(allFaculty)) {
        if (id !== facultyId && rec && rec.linkedUid === cleanUid) {
            throw new Error(`This user account is already linked to ${rec.fullName || id}. Unlink it first.`);
        }
    }
    await update(ref(firebaseDb, `faculty/${facultyId}`), { linkedUid: cleanUid });
    await update(ref(firebaseDb, `memberships/${cleanUid}`), {
        linkedFacultyId: facultyId,
        updatedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "LINK_FACULTY_UID",
        entityType: "FACULTY",
        entityId: facultyId,
        summary: `Linked Firebase account ${targetEmail || cleanUid} to faculty record ${facultyName || facultyId}. (Role unchanged — grant FACULTY separately if needed.)`,
    });
}
export async function adminUnlinkFacultyUid(actor, facultyId, previousUid, facultyName) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can unlink faculty accounts.");
    }
    await update(ref(firebaseDb, `faculty/${facultyId}`), { linkedUid: null });
    if (previousUid) {
        await update(ref(firebaseDb, `memberships/${previousUid}`), {
            linkedFacultyId: null,
            updatedAt: Date.now(),
        });
    }
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "UNLINK_FACULTY_UID",
        entityType: "FACULTY",
        entityId: facultyId,
        summary: `Unlinked Firebase account (${previousUid || "none"}) from faculty record ${facultyName || facultyId}.`,
    });
}
// ---------------------------------------------------------------------------
// 9. Hostel–Day Scholar Assistance (Atomic Accept + Lifecycle)
// ---------------------------------------------------------------------------
export function subscribeAssistanceRequests(onData, onError) {
    const qRef = query(ref(firebaseDb, "assistance"), orderByChild("createdAt"), limitToLast(150));
    return onValue(qRef, (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
export async function createAssistanceRequest(requester, input) {
    const safetyErr = validateAssistanceItemName(input.itemName, input.description);
    if (safetyErr)
        throw new Error(safetyErr);
    const listRef = ref(firebaseDb, "assistance");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        requesterUid: requester.uid,
        requesterName: requester.name,
        requesterBranch: requester.branch || null,
        requesterSemester: requester.semester || null,
        requesterHostelBlock: requester.hostelBlock || null,
        helperUid: null,
        helperName: null,
        helperBranch: null,
        helperSemester: null,
        itemName: input.itemName.trim(),
        category: input.category.trim() || "Stationery",
        description: input.description.trim(),
        estimatedCost: input.estimatedCost?.trim() || null,
        agreedExpense: null,
        receiptNote: null,
        quantity: input.quantity,
        neededBy: new Date(input.neededBy).toISOString(),
        urgency: input.urgency,
        collectionPoint: input.collectionPoint.trim(),
        additionalNotes: input.additionalNotes?.trim() || null,
        status: "OPEN",
        progressNote: null,
        issueReason: null,
        isDemo: Boolean(requester.isDemo),
        createdAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    return record;
}
export async function updateOwnedAssistanceRequest(requestId, patch) {
    if (patch.itemName !== undefined || patch.description !== undefined) {
        const err = validateAssistanceItemName(patch.itemName || "", patch.description || "");
        if (err)
            throw new Error(err);
    }
    await update(ref(firebaseDb, `assistance/${requestId}`), {
        ...patch,
        updatedAt: Date.now(),
    });
}
export async function acceptAssistanceRequest(helper, request) {
    if (request.requesterUid === helper.uid) {
        throw new Error("You cannot accept your own request.");
    }
    const res = await runTransaction(ref(firebaseDb, `assistance/${request.id}`), (current) => {
        if (!current || typeof current !== "object")
            return current;
        if (current.status !== "OPEN" || current.helperUid) {
            return; // abort: another helper already accepted
        }
        return {
            ...current,
            helperUid: helper.uid,
            helperName: helper.name,
            helperBranch: helper.branch || null,
            helperSemester: helper.semester || null,
            status: "ACCEPTED",
            progressNote: "Accepted voluntarily.",
            updatedAt: Date.now(),
        };
    });
    if (!res.committed) {
        throw new Error("This request was already accepted by another student.");
    }
    await createNotification(request.requesterUid, {
        title: "Hostel Request Accepted",
        message: `${helper.name} volunteered to help with "${request.itemName}".`,
        link: "/hostel-assistance",
        type: "ASSISTANCE",
        isDemo: request.isDemo,
    }).catch(() => { });
}
export async function updateAssistanceWorkflow(actor, request, input) {
    const payload = {
        status: input.status,
        updatedAt: Date.now(),
    };
    if (input.progressNote !== undefined)
        payload.progressNote = input.progressNote.trim() || null;
    if (input.agreedExpense !== undefined)
        payload.agreedExpense = input.agreedExpense.trim() || null;
    if (input.receiptNote !== undefined)
        payload.receiptNote = input.receiptNote.trim() || null;
    if (input.status === "ISSUE_REPORTED") {
        payload.issueReason = input.issueReason?.trim() || "Issue reported during handoff.";
    }
    await update(ref(firebaseDb, `assistance/${request.id}`), payload);
    if (input.status === "ISSUE_REPORTED") {
        await submitModerationReport(actor, {
            targetType: "ASSISTANCE",
            targetId: request.id,
            targetLabel: request.itemName,
            reason: input.issueReason?.trim() || "Hostel assistance issue reported",
            details: input.progressNote || null,
        });
    }
    const notifyUid = actor.uid === request.helperUid ? request.requesterUid : request.helperUid;
    if (notifyUid) {
        await createNotification(notifyUid, {
            title: `Assistance: ${input.status.replace(/_/g, " ")}`,
            message: `"${request.itemName}" updated by ${actor.name}.`,
            link: "/hostel-assistance",
            type: "ASSISTANCE",
            isDemo: request.isDemo,
        }).catch(() => { });
    }
}
// ---------------------------------------------------------------------------
// 10. Correction Reporting & Content Moderation & Audit Logs
// ---------------------------------------------------------------------------
export async function submitCorrectionReport(reporter, input) {
    const listRef = ref(firebaseDb, "corrections");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        reporterUid: reporter.uid,
        reporterName: reporter.name,
        targetType: input.targetType,
        targetId: input.targetId,
        targetLabel: input.targetLabel.trim(),
        description: input.description.trim(),
        status: "OPEN",
        staffNote: null,
        reviewedByUid: null,
        reviewedByName: null,
        submittedAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    return record;
}
export function subscribeStaffCorrections(onData, onError) {
    return onValue(query(ref(firebaseDb, "corrections"), orderByChild("submittedAt"), limitToLast(100)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.submittedAt - a.submittedAt);
        onData(list);
    }, onError);
}
export function subscribeUserCorrections(uid, onData, onError) {
    return onValue(query(ref(firebaseDb, "corrections"), orderByChild("reporterUid"), equalTo(uid)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.submittedAt - a.submittedAt);
        onData(list);
    }, onError);
}
export async function resolveCorrectionReport(reviewer, reportId, status, staffNote) {
    await update(ref(firebaseDb, `corrections/${reportId}`), {
        status,
        staffNote: staffNote?.trim() || null,
        reviewedByUid: reviewer.uid,
        reviewedByName: reviewer.name,
        updatedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: reviewer.uid,
        actorName: reviewer.name,
        actorRole: reviewer.role,
        action: `CORRECTION_${status}`,
        entityType: "CORRECTION",
        entityId: reportId,
        summary: `Marked correction report ${reportId} as ${status}`,
    });
}
export async function submitModerationReport(reporter, input) {
    const listRef = ref(firebaseDb, "moderation");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const now = Date.now();
    const record = {
        id,
        reporterUid: reporter.uid,
        reporterName: reporter.name,
        targetType: input.targetType,
        targetId: input.targetId,
        targetLabel: input.targetLabel,
        reason: input.reason.trim(),
        details: input.details?.trim() || null,
        status: "OPEN",
        adminNote: null,
        reviewedByUid: null,
        createdAt: now,
        updatedAt: now,
    };
    await set(itemRef, record);
    return record;
}
export function subscribeModerationReports(onData, onError) {
    return onValue(query(ref(firebaseDb, "moderation"), orderByChild("createdAt"), limitToLast(100)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
export async function resolveModerationReport(admin, reportId, status, adminNote) {
    await update(ref(firebaseDb, `moderation/${reportId}`), {
        status,
        adminNote: adminNote?.trim() || null,
        reviewedByUid: admin.uid,
        updatedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: admin.uid,
        actorName: admin.name,
        actorRole: admin.role,
        action: `MODERATION_${status}`,
        entityType: "MODERATION",
        entityId: reportId,
        summary: `Resolved moderation report ${reportId} (${status})`,
    });
}
export async function appendAuditLog(input) {
    const listRef = ref(firebaseDb, "auditLogs");
    const itemRef = push(listRef);
    const id = itemRef.key;
    const record = {
        ...input,
        id,
        createdAt: Date.now(),
    };
    await set(itemRef, record);
}
export function subscribeAuditLogs(onData, onError) {
    return onValue(query(ref(firebaseDb, "auditLogs"), orderByChild("createdAt"), limitToLast(100)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
// ---------------------------------------------------------------------------
// 11. Notifications & Authorized Global Search
// ---------------------------------------------------------------------------
export function subscribeNotifications(uid, onData, onError) {
    return onValue(query(ref(firebaseDb, `notifications/${uid}`), orderByChild("createdAt"), limitToLast(30)), (snap) => {
        const list = mapSnapshotRecord(snap.val()).sort((a, b) => b.createdAt - a.createdAt);
        onData(list);
    }, onError);
}
export async function createNotification(targetUid, input) {
    const listRef = ref(firebaseDb, `notifications/${targetUid}`);
    const itemRef = push(listRef);
    const id = itemRef.key;
    const record = {
        ...input,
        id,
        uid: targetUid,
        isRead: false,
        createdAt: Date.now(),
    };
    await set(itemRef, record);
}
export async function markNotificationsRead(uid, ids) {
    if (ids.length === 0)
        return;
    const updates = {};
    for (const id of ids) {
        updates[`notifications/${uid}/${id}/isRead`] = true;
    }
    await update(ref(firebaseDb), updates);
}
export async function searchAuthorizedCampusData(searchText, viewer) {
    const q = searchText.trim().toLowerCase();
    if (q.length < 2) {
        return {
            resources: [],
            announcements: [],
            rooms: [],
            faculty: [],
            laboratories: [],
            lostFound: [],
        };
    }
    const [resSnap, annSnap, roomsSnap, labsSnap, facSnap, lfSnap] = await Promise.all([
        get(ref(firebaseDb, "resources")),
        get(ref(firebaseDb, "announcements")),
        get(ref(firebaseDb, "campus/rooms")),
        get(ref(firebaseDb, "campus/laboratories")),
        get(ref(firebaseDb, "faculty")),
        get(ref(firebaseDb, "lostFound")),
    ]);
    const isStaff = viewer.role === "ADMIN" || viewer.role === "FACULTY";
    const resources = mapSnapshotRecord(resSnap.val())
        .filter((r) => (r.approvalStatus === "APPROVED" || r.uploaderUid === viewer.uid || isStaff) &&
        (`${r.title} ${r.subject} ${r.subjectCode || ""} ${r.branch}`.toLowerCase().includes(q)))
        .slice(0, 6);
    const announcements = mapSnapshotRecord(annSnap.val())
        .filter((a) => `${a.title} ${a.content} ${a.department}`.toLowerCase().includes(q))
        .slice(0, 6);
    const rooms = mapSnapshotRecord(roomsSnap.val())
        .filter((r) => `${r.name} ${r.roomNumber} ${r.description || ""}`.toLowerCase().includes(q))
        .slice(0, 6);
    const laboratories = mapSnapshotRecord(labsSnap.val())
        .filter((l) => `${l.name} ${l.roomNumber} ${l.abbreviation} ${l.subjects.join(" ")}`.toLowerCase().includes(q))
        .slice(0, 6);
    const faculty = mapSnapshotRecord(facSnap.val())
        .filter((f) => `${f.fullName} ${f.designation} ${f.departmentName}`.toLowerCase().includes(q))
        .slice(0, 6);
    const lostFound = mapSnapshotRecord(lfSnap.val())
        .filter((lf) => `${lf.title} ${lf.description} ${lf.locationName}`.toLowerCase().includes(q))
        .slice(0, 6);
    return { resources, announcements, rooms, faculty, laboratories, lostFound };
}
// ---------------------------------------------------------------------------
// 12. Idempotent Synthetic Demonstration Data Seeder (Admin Only)
// ---------------------------------------------------------------------------
export async function seedSyntheticDemoDataToRtdb(actor) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can seed Firebase Realtime Database.");
    }
    const now = Date.now();
    const metaSnap = await get(ref(firebaseDb, "campus/meta/dataOrigin"));
    const hasRealCampus = metaSnap.exists() && metaSnap.val() === "REAL_PDF";
    const demo = createSyntheticDemoDataset(actor.uid, actor.name, now);
    const avail = createSyntheticFacultyAvailability(actor.uid, now);
    // Write per authorized node so root ".write: false" stays locked in database.rules.json
    // NEVER overwrite imported real Sahyadri campus data or real faculty records!
    const writes = [
        ...Object.entries(SYNTHETIC_FACULTY).map(([id, fac]) => set(ref(firebaseDb, `faculty/${id}`), { ...fac, isDemo: true })),
        ...Object.entries(avail).map(([id, av]) => set(ref(firebaseDb, `facultyAvailability/${id}`), av)),
        ...Object.entries(demo.resources).map(([id, res]) => set(ref(firebaseDb, `resources/${id}`), { ...res, isDemo: true })),
        ...Object.entries(demo.announcements).map(([id, ann]) => set(ref(firebaseDb, `announcements/${id}`), { ...ann, isDemo: true })),
        ...Object.entries(demo.reminders).map(([id, rem]) => set(ref(firebaseDb, `reminders/${actor.uid}/${id}`), { ...rem, isDemo: true })),
        ...Object.entries(demo.lostFound).map(([id, lf]) => set(ref(firebaseDb, `lostFound/${id}`), { ...lf, isDemo: true })),
        ...Object.entries(demo.assistance).map(([id, ast]) => set(ref(firebaseDb, `assistance/${id}`), { ...ast, isDemo: true })),
        ...Object.entries(demo.corrections).map(([id, cor]) => set(ref(firebaseDb, `corrections/${id}`), { ...cor, isDemo: true })),
        ...Object.entries(demo.notifications || {}).map(([id, notif]) => set(ref(firebaseDb, `notifications/${actor.uid}/${id}`), { ...notif, isDemo: true })),
    ];
    if (!hasRealCampus) {
        writes.unshift(set(ref(firebaseDb, "campus"), {
            buildings: SYNTHETIC_BUILDINGS,
            floors: SYNTHETIC_FLOORS,
            rooms: SYNTHETIC_ROOMS,
            laboratories: SYNTHETIC_LABS,
            navigationGraph: {
                nodes: SYNTHETIC_NAV_NODES,
                edges: SYNTHETIC_NAV_EDGES,
            },
        }));
    }
    await Promise.all(writes);
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "SEED_SYNTHETIC_DEMO",
        entityType: "SYSTEM",
        entityId: "synthetic_seed",
        summary: hasRealCampus
            ? "Seeded labelled isDemo sample module records (preserved real Sahyadri /campus & /faculty)."
            : "Seeded idempotent synthetic Sprint 2.0 campus & demonstration data.",
    });
}
export async function previewDemoDataOperations(actorUid) {
    const demo = createSyntheticDemoDataset(actorUid, "Administrator", Date.now());
    const seedCounts = {
        demoFaculty: Object.keys(SYNTHETIC_FACULTY).length,
        resources: Object.keys(demo.resources).length,
        announcements: Object.keys(demo.announcements).length,
        reminders: Object.keys(demo.reminders).length,
        lostFound: Object.keys(demo.lostFound).length,
        assistance: Object.keys(demo.assistance).length,
        corrections: Object.keys(demo.corrections).length,
        notifications: Object.keys(demo.notifications || {}).length,
    };
    const existingDemoCounts = {
        demoFaculty: 0,
        resources: 0,
        announcements: 0,
        reminders: 0,
        lostFound: 0,
        assistance: 0,
        corrections: 0,
        notifications: 0,
    };
    const checks = [
        ["faculty", "demoFaculty"],
        ["resources", "resources"],
        ["announcements", "announcements"],
        ["lostFound", "lostFound"],
        ["assistance", "assistance"],
        ["corrections", "corrections"],
        [`reminders/${actorUid}`, "reminders"],
        [`notifications/${actorUid}`, "notifications"],
    ];
    for (const [pathKey, bucket] of checks) {
        const snap = await get(ref(firebaseDb, pathKey));
        if (!snap.exists())
            continue;
        for (const rec of Object.values(snap.val() || {})) {
            if (rec && rec.isDemo === true)
                existingDemoCounts[bucket] += 1;
        }
    }
    return {
        seedCounts,
        seedTotal: Object.values(seedCounts).reduce((a, b) => a + b, 0),
        existingDemoCounts,
        existingDemoTotal: Object.values(existingDemoCounts).reduce((a, b) => a + b, 0),
        sampleTitles: {
            resources: Object.values(demo.resources).map((r) => r.title),
            announcements: Object.values(demo.announcements).map((a) => a.title),
            lostFound: Object.values(demo.lostFound).map((l) => l.title),
            demoFaculty: Object.values(SYNTHETIC_FACULTY).map((f) => f.fullName),
        },
    };
}
export async function removeDemoRecordsOnlyFromRtdb(actor) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can remove demo records.");
    }
    const targets = ["resources", "announcements", "lostFound", "assistance", "faculty"];
    const removals = [];
    for (const col of targets) {
        const snap = await get(ref(firebaseDb, col));
        if (!snap.exists())
            continue;
        for (const [id, rec] of Object.entries(snap.val() || {})) {
            if (rec && rec.isDemo === true) {
                removals.push(remove(ref(firebaseDb, `${col}/${id}`)));
                if (col === "faculty") {
                    removals.push(remove(ref(firebaseDb, `facultyAvailability/${id}`)));
                }
            }
        }
    }
    const remSnap = await get(ref(firebaseDb, `reminders/${actor.uid}`));
    if (remSnap.exists()) {
        for (const [id, rec] of Object.entries(remSnap.val() || {})) {
            if (rec && rec.isDemo === true) {
                removals.push(remove(ref(firebaseDb, `reminders/${actor.uid}/${id}`)));
            }
        }
    }
    const notifSnap = await get(ref(firebaseDb, `notifications/${actor.uid}`));
    if (notifSnap.exists()) {
        for (const [id, rec] of Object.entries(notifSnap.val() || {})) {
            if (rec && rec.isDemo === true) {
                removals.push(remove(ref(firebaseDb, `notifications/${actor.uid}/${id}`)));
            }
        }
    }
    const corSnap = await get(ref(firebaseDb, "corrections"));
    if (corSnap.exists()) {
        for (const [id, rec] of Object.entries(corSnap.val() || {})) {
            if (rec && rec.isDemo === true) {
                removals.push(remove(ref(firebaseDb, `corrections/${id}`)));
            }
        }
    }
    await Promise.all(removals);
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "REMOVE_DEMO_ONLY",
        entityType: "SYSTEM",
        entityId: "demo_cleanup",
        summary: `Removed ${removals.length} labelled isDemo records only; real Sahyadri data & user accounts preserved.`,
    });
    return { removedCount: removals.length };
}
export async function previewRealCampusImport() {
    const [campusRoomsSnap, facultySnap] = await Promise.all([
        get(ref(firebaseDb, "campus/rooms")),
        get(ref(firebaseDb, "faculty")),
    ]);
    const existingRooms = (campusRoomsSnap.exists() ? campusRoomsSnap.val() : {});
    const existingFaculty = (facultySnap.exists() ? facultySnap.val() : {});
    let newRoomsCount = 0;
    let updatedRoomsCount = 0;
    for (const id of Object.keys(REAL_ROOMS)) {
        if (existingRooms[id])
            updatedRoomsCount += 1;
        else
            newRoomsCount += 1;
    }
    let newFacultyCount = 0;
    let duplicateFacultySkipped = 0;
    for (const id of Object.keys(REAL_FACULTY)) {
        if (existingFaculty[id])
            duplicateFacultySkipped += 1;
        else
            newFacultyCount += 1;
    }
    const existingDemoFacultyToKeepSeparate = Object.values(existingFaculty).filter((f) => f.isDemo).length;
    return {
        sourceDocument: REAL_DATA_SOURCE_DOC,
        summary: getRealCampusSummary(),
        existingCampusRooms: Object.keys(existingRooms).length,
        existingFacultyCount: Object.keys(existingFaculty).length,
        existingDemoFacultyToKeepSeparate,
        newRoomsCount,
        updatedRoomsCount,
        newFacultyCount,
        duplicateFacultySkipped,
        openConflicts: Object.values(REAL_CAMPUS_CONFLICTS),
    };
}
/**
 * Idempotent Admin-only import of verified Sahyadri campus data extracted from
 * college map.pdf. Preserves ALL user accounts, memberships, reminders,
 * resources, announcements, Lost & Found posts, assistance requests, audit logs,
 * existing facultyAvailability updates, and keeps synthetic demo records separate.
 */
export async function importRealCampusDataToRtdb(actor) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can import real campus data.");
    }
    const preview = await previewRealCampusImport();
    const [existingCampusSnap, existingFacultySnap] = await Promise.all([
        get(ref(firebaseDb, "campus")),
        get(ref(firebaseDb, "faculty")),
    ]);
    const now = Date.now();
    const previousCampus = existingCampusSnap.exists() ? existingCampusSnap.val() : null;
    const previousFacultyMap = (existingFacultySnap.exists() ? existingFacultySnap.val() : {});
    // Preserve the original pre-real rollback snapshot across idempotent re-imports
    // so clicking "Import Real Dataset" twice never overwrites the pre-import backup.
    const alreadyReal = previousCampus?.meta?.dataOrigin === "REAL_PDF";
    const rollbackPayload = alreadyReal && previousCampus?.rollbackSnapshot
        ? previousCampus.rollbackSnapshot
        : previousCampus
            ? {
                savedAt: now,
                savedBy: actor.uid,
                campus: {
                    buildings: previousCampus.buildings ?? null,
                    floors: previousCampus.floors ?? null,
                    rooms: previousCampus.rooms ?? null,
                    laboratories: previousCampus.laboratories ?? null,
                    departments: previousCampus.departments ?? null,
                    conflicts: previousCampus.conflicts ?? null,
                    navigationGraph: previousCampus.navigationGraph ?? null,
                    meta: previousCampus.meta ?? null,
                },
                facultyIdsWritten: Object.keys(REAL_FACULTY),
            }
            : null;
    // Preserve any existing faculty linkedUid / manually verified cabinNumber on re-import
    const mergedFacultyWrites = Object.entries(REAL_FACULTY).map(([id, rec]) => {
        const prev = previousFacultyMap[id];
        const merged = prev
            ? {
                ...rec,
                linkedUid: prev.linkedUid ?? null,
                cabinNumber: prev.cabinNumber ?? rec.cabinNumber,
                consultationHours: prev.consultationHours ?? rec.consultationHours,
                officialEmail: prev.officialEmail ?? rec.officialEmail,
            }
            : rec;
        return set(ref(firebaseDb, `faculty/${id}`), merged);
    });
    // Preserve existing resolved conflicts on idempotent re-import
    const prevConflicts = (previousCampus?.conflicts ?? {});
    const mergedConflicts = {};
    for (const [id, c] of Object.entries(REAL_CAMPUS_CONFLICTS)) {
        const prev = prevConflicts[id];
        mergedConflicts[id] =
            prev && prev.status === "RESOLVED"
                ? prev
                : c;
    }
    await Promise.all([
        set(ref(firebaseDb, "campus"), {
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
                importedBy: actor.uid,
            },
            rollbackSnapshot: rollbackPayload,
        }),
        ...mergedFacultyWrites,
    ]);
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "IMPORT_REAL_CAMPUS_DATA",
        entityType: "SYSTEM",
        entityId: "real_sahyadri_pdf_import",
        summary: `Imported real Sahyadri dataset (${preview.summary.buildings} buildings, ${preview.summary.rooms} rooms, ${preview.summary.laboratories} labs, ${preview.summary.teachingAndLeadershipFaculty} faculty, ${preview.summary.supportingStaff} supporting staff, ${preview.summary.conflicts} conflicts tracked).`,
    });
    return preview;
}
export async function rollbackRealCampusImport(actor) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can roll back campus data.");
    }
    const snap = await get(ref(firebaseDb, "campus/rollbackSnapshot"));
    if (!snap.exists()) {
        throw new Error("No rollback snapshot is available.");
    }
    const backup = snap.val();
    await set(ref(firebaseDb, "campus"), backup.campus);
    if (Array.isArray(backup.facultyIdsWritten)) {
        await Promise.all(backup.facultyIdsWritten.map((fid) => remove(ref(firebaseDb, `faculty/${fid}`))));
    }
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "ROLLBACK_REAL_CAMPUS_DATA",
        entityType: "SYSTEM",
        entityId: "real_sahyadri_pdf_import",
        summary: "Rolled back real Sahyadri campus import to previous snapshot.",
    });
}
export async function resolveCampusConflict(actor, conflictId, resolutionNote) {
    if (actor.role !== "ADMIN") {
        throw new Error("Only an authorized Administrator can resolve campus data conflicts.");
    }
    await update(ref(firebaseDb, `campus/conflicts/${conflictId}`), {
        status: "RESOLVED",
        resolutionNote: resolutionNote.trim() || "Verified onsite by administrator.",
        resolvedByUid: actor.uid,
        resolvedAt: Date.now(),
    });
    await appendAuditLog({
        actorUid: actor.uid,
        actorName: actor.name,
        actorRole: actor.role,
        action: "RESOLVE_CAMPUS_CONFLICT",
        entityType: "CAMPUS_CONFLICT",
        entityId: conflictId,
        summary: `Resolved conflict ${conflictId}: ${resolutionNote.trim()}`,
    });
}
