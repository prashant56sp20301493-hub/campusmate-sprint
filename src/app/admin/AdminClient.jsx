"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, Database, Eye, FileWarning, Link2, RotateCcw, Save, ShieldCheck, Trash2, Unlink, Upload, UserCheck, X, XCircle, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { adminLinkFacultyUid, adminUnlinkFacultyUid, adminUpdateFacultyRecord, adminUpdateMembership, adminVerifyOrUpdateRoom, deleteAnnouncement, deleteAcademicResource, fetchCampusCatalog, formatRtdbError, importRealCampusDataToRtdb, listAllUsersAndMemberships, moderateAcademicResource, previewDemoDataOperations, previewRealCampusImport, removeDemoRecordsOnlyFromRtdb, resolveCampusConflict, resolveCorrectionReport, resolveModerationReport, rollbackRealCampusImport, seedSyntheticDemoDataToRtdb, subscribeAnnouncements, subscribeAuditLogs, subscribeFacultyDirectory, subscribeModerationReports, subscribeResources, subscribeStaffCorrections, } from "@/lib/rtdb-service";
export function AdminClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeName = authProfile?.fullName || user.fullName;
    const activeRole = authProfile?.role || user.role;
    const [tab, setTab] = useState("USERS");
    const [notice, setNotice] = useState(null);
    const [err, setErr] = useState(null);
    const [busySeed, setBusySeed] = useState(false);
    const [usersList, setUsersList] = useState([]);
    const [corrections, setCorrections] = useState([]);
    const [moderation, setModeration] = useState([]);
    const [resources, setResources] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [conflicts, setConflicts] = useState([]);
    const [hasRollback, setHasRollback] = useState(false);
    const [importPreview, setImportPreview] = useState(null);
    const [busyImport, setBusyImport] = useState(false);
    const [conflictNotes, setConflictNotes] = useState({});
    const [auditLogs, setAuditLogs] = useState([]);
    const [cabinEdits, setCabinEdits] = useState({});
    // Faculty account linking state
    const [linkFacSearch, setLinkFacSearch] = useState("");
    const [linkUserSearch, setLinkUserSearch] = useState("");
    const [linkDrafts, setLinkDrafts] = useState({});
    // Sample data preview modal state
    const [demoPreview, setDemoPreview] = useState(null);
    const [demoModalOpen, setDemoModalOpen] = useState(false);
    function flash(msg) {
        setNotice(msg);
        setTimeout(() => setNotice(null), 4000);
    }
    async function refreshUsersAndCampus() {
        try {
            const [uList, cat] = await Promise.all([
                listAllUsersAndMemberships(),
                fetchCampusCatalog(),
            ]);
            setUsersList(uList);
            setRooms(cat.rooms);
            setConflicts(cat.conflicts);
            setHasRollback(Boolean(cat.meta?.hasRollbackSnapshot));
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
    }
    async function handleDryRunRealImport() {
        setBusyImport(true);
        setErr(null);
        try {
            const prev = await previewRealCampusImport();
            setImportPreview(prev);
            setTab("CAMPUS");
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusyImport(false);
        }
    }
    async function handleExecuteRealImport() {
        setBusyImport(true);
        setErr(null);
        try {
            const res = await importRealCampusDataToRtdb({
                uid,
                name: activeName,
                role: activeRole,
            });
            setImportPreview(null);
            flash(`Real Sahyadri dataset imported (${res.summary.buildings} buildings, ${res.summary.rooms} rooms, ${res.summary.laboratories} labs, ${res.summary.teachingAndLeadershipFaculty} faculty, ${res.summary.supportingStaff} supporting staff).`);
            await refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusyImport(false);
        }
    }
    async function handleRollbackImport() {
        setBusyImport(true);
        setErr(null);
        try {
            await rollbackRealCampusImport({ uid, name: activeName, role: activeRole });
            flash("Rolled back real Sahyadri campus import to previous snapshot.");
            await refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusyImport(false);
        }
    }
    useEffect(() => {
        refreshUsersAndCampus();
        const onErr = (error) => setErr(formatRtdbError(error));
        const u1 = subscribeStaffCorrections(setCorrections, onErr);
        const u2 = subscribeModerationReports(setModeration, onErr);
        const u3 = subscribeResources(setResources, onErr);
        const u4 = subscribeAnnouncements(setAnnouncements, onErr);
        const u5 = subscribeFacultyDirectory((list) => setFaculties(list), onErr);
        const u6 = subscribeAuditLogs(setAuditLogs, onErr);
        return () => {
            u1();
            u2();
            u3();
            u4();
            u5();
            u6();
        };
    }, []);
    async function handleMembershipChange(targetUid, role, membershipStatus) {
        try {
            await adminUpdateMembership({ uid, name: activeName, role: activeRole }, targetUid, { role, membershipStatus });
            flash("User role & membership updated.");
            refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
    }
    async function handleOpenDemoPreview() {
        setBusySeed(true);
        setErr(null);
        try {
            const p = await previewDemoDataOperations(uid);
            setDemoPreview(p);
            setDemoModalOpen(true);
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusySeed(false);
        }
    }
    async function handleSeedSynthetic(label = "seeded") {
        setBusySeed(true);
        setErr(null);
        try {
            await seedSyntheticDemoDataToRtdb({ uid, name: activeName, role: activeRole });
            flash(`Labelled isDemo sample records ${label} safely (real Sahyadri campus & user data preserved).`);
            setDemoModalOpen(false);
            refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusySeed(false);
        }
    }
    async function handleRemoveDemoOnly() {
        setBusySeed(true);
        setErr(null);
        try {
            const prev = await previewDemoDataOperations(uid);
            if (!window.confirm(`Remove ONLY ${prev.existingDemoTotal} record(s) marked isDemo=true? Real Sahyadri campus data and user accounts will NOT be touched.`)) {
                return;
            }
            const res = await removeDemoRecordsOnlyFromRtdb({ uid, name: activeName, role: activeRole });
            flash(`Removed ${res.removedCount} labelled demo record(s). Real data preserved.`);
            setDemoModalOpen(false);
            refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
        finally {
            setBusySeed(false);
        }
    }
    async function handleLinkFaculty(fac) {
        const targetUid = linkDrafts[fac.id];
        if (!targetUid) {
            setErr("Select a verified Firebase account to link first.");
            return;
        }
        const targetEntry = usersList.find((u) => u.membership.uid === targetUid);
        const targetLabel = targetEntry?.user?.email || targetEntry?.membership?.email || targetUid;
        if (!window.confirm(`Link Firebase account ${targetLabel} to ${fac.fullName}? (This does NOT automatically change the account's role.)`)) {
            return;
        }
        setErr(null);
        try {
            await adminLinkFacultyUid({ uid, name: activeName, role: activeRole }, fac.id, targetUid, fac.fullName, targetLabel);
            flash(`Linked ${targetLabel} to ${fac.fullName}.`);
            refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
    }
    async function handleUnlinkFaculty(fac) {
        if (!window.confirm(`Unlink Firebase account from ${fac.fullName}?`)) {
            return;
        }
        setErr(null);
        try {
            await adminUnlinkFacultyUid({ uid, name: activeName, role: activeRole }, fac.id, fac.linkedUid, fac.fullName);
            flash(`Unlinked account from ${fac.fullName}.`);
            refreshUsersAndCampus();
        }
        catch (error) {
            setErr(formatRtdbError(error));
        }
    }
    return (<AppShell user={user} allowedRoles={["ADMIN"]} title="Administration Console" subtitle="Manage student memberships, resource approvals, correction reports, content moderation, synthetic campus data, and audit logs.">
      <div className="space-y-5">
        {err && (<div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs px-4 py-3">
            {err}
          </div>)}
        {notice && (<div className="rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold px-4 py-3">
            {notice}
          </div>)}

        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
            { key: "USERS", label: `Accounts (${usersList.length})` },
            { key: "CORRECTIONS", label: `Corrections (${corrections.filter((c) => c.status === "OPEN").length})` },
            { key: "MODERATION", label: `Moderation (${moderation.filter((m) => m.status === "OPEN").length})` },
            { key: "CAMPUS", label: "Campus & Faculty" },
            { key: "CONTENT", label: "Resources & Notices" },
            { key: "AUDIT", label: "Audit Logs" },
        ].map((t) => (<button key={t.key} type="button" onClick={() => setTab(t.key)} className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${tab === t.key
                ? "bg-[#0f274a] text-white border-[#0f274a]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                {t.label}
              </button>))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busySeed} onClick={handleOpenDemoPreview} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold">
              <Eye className="w-3.5 h-3.5"/>
              Preview Sample Data
            </button>
            <button type="button" disabled={busySeed} onClick={() => handleSeedSynthetic("seeded")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold">
              <Database className="w-3.5 h-3.5"/>
              Seed Sample Data
            </button>
            <button type="button" disabled={busySeed} onClick={handleRemoveDemoOnly} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold">
              <Trash2 className="w-3.5 h-3.5"/>
              Remove Demo Only
            </button>
            <button type="button" disabled={busySeed} onClick={() => handleSeedSynthetic("restored")} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-xs font-semibold">
              <RotateCcw className="w-3.5 h-3.5"/>
              Restore Demo
            </button>
          </div>
        </div>

        {/* Users & Memberships */}
        {tab === "USERS" && (<div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-teal-600"/>
              User Accounts &amp; Membership Approvals
            </h2>
            {usersList.length === 0 ? (<p className="text-xs text-slate-500">No Firebase user records found yet.</p>) : (<div className="divide-y divide-slate-100">
                {usersList.map(({ profile, membership }) => (<div key={membership.uid} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-[#0f274a]">
                        {profile?.fullName || membership.email}{" "}
                        <span className="font-mono font-normal text-slate-500">
                          ({membership.usn || "No USN"})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {membership.email} • Role: <strong>{membership.role}</strong> • Status:{" "}
                        <strong>{membership.membershipStatus}</strong>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => handleMembershipChange(membership.uid, "STUDENT", "VERIFIED_STUDENT")} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                        Approve Student
                      </button>
                      <button type="button" onClick={() => handleMembershipChange(membership.uid, "STUDENT", "DEMO_APPROVED")} className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        Approve Demo
                      </button>
                      <button type="button" onClick={() => handleMembershipChange(membership.uid, "FACULTY", "STAFF")} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-semibold">
                        Grant Faculty
                      </button>
                      <button type="button" onClick={() => handleMembershipChange(membership.uid, "GUEST", "SUSPENDED")} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-semibold">
                        Suspend
                      </button>
                    </div>
                  </div>))}
              </div>)}
          </div>)}

        {/* Corrections */}
        {tab === "CORRECTIONS" && (<div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
              <FileWarning className="w-4 h-4 text-amber-600"/>
              Correction Reports Queue
            </h2>
            {corrections.length === 0 ? (<p className="text-xs text-slate-500">No correction reports submitted yet.</p>) : (corrections.map((c) => (<div key={c.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-[#0f274a]">
                      [{c.targetType}] {c.targetLabel}
                    </div>
                    <p className="text-slate-700">{c.description}</p>
                    <div className="text-[11px] text-slate-500">
                      Reported by {c.reporterName} • Status: <strong>{c.status}</strong>
                    </div>
                  </div>
                  {c.status === "OPEN" && (<div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => resolveCorrectionReport({ uid, name: activeName, role: activeRole }, c.id, "RESOLVED", "Verified and updated.")} className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-semibold">
                        Resolve
                      </button>
                      <button type="button" onClick={() => resolveCorrectionReport({ uid, name: activeName, role: activeRole }, c.id, "DISMISSED", "No change required.")} className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 font-semibold">
                        Dismiss
                      </button>
                    </div>)}
                </div>)))}
          </div>)}

        {/* Moderation */}
        {tab === "MODERATION" && (<div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-[#0f274a]">Content &amp; Safety Moderation</h2>
            {moderation.length === 0 ? (<p className="text-xs text-slate-500">No reported posts or assistance issues.</p>) : (moderation.map((m) => (<div key={m.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#0f274a]">
                      [{m.targetType}] {m.targetLabel} — {m.reason}
                    </div>
                    <div className="text-slate-600">
                      Reported by {m.reporterName} • Status: {m.status}
                    </div>
                  </div>
                  {m.status === "OPEN" && (<button type="button" onClick={() => resolveModerationReport({ uid, name: activeName, role: activeRole }, m.id, "RESOLVED", "Reviewed by administrator.")} className="px-3 py-1.5 rounded-xl bg-[#0f274a] text-white font-semibold">
                      Resolve
                    </button>)}
                </div>)))}
          </div>)}

        {/* Campus & Faculty */}
        {tab === "CAMPUS" && (<div className="space-y-5">
            {/* Real Sahyadri PDF Import Panel (Dry-Run, Idempotent Import & Rollback) */}
            <div className="bg-white rounded-3xl p-5 border border-teal-200 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
                    <Upload className="w-4 h-4 text-teal-600"/>
                    Real Sahyadri Campus Data Import (college map.pdf)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Idempotent Admin-only import. Preserves all user accounts, memberships, reminders, resources, announcements, Lost &amp; Found, assistance requests, audit logs, and existing faculty availability.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button type="button" disabled={busyImport} onClick={handleDryRunRealImport} className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f274a] text-xs font-bold border border-slate-300">
                    {busyImport ? "Working..." : "Dry-Run Preview"}
                  </button>
                  <button type="button" disabled={busyImport} onClick={handleExecuteRealImport} className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold">
                    Import Real Dataset
                  </button>
                  {hasRollback && (<button type="button" disabled={busyImport} onClick={handleRollbackImport} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold">
                      <RotateCcw className="w-3.5 h-3.5"/> Rollback
                    </button>)}
                </div>
              </div>

              {importPreview && (<div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-4 text-xs space-y-2">
                  <div className="font-bold text-[#0f274a]">
                    Dry-Run Preview — {importPreview.sourceDocument}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <div className="bg-white p-2 rounded-xl border border-teal-100">
                      <strong>{importPreview.summary.buildings}</strong> Buildings / Zones
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-teal-100">
                      <strong>{importPreview.summary.rooms}</strong> Rooms ({importPreview.newRoomsCount} new, {importPreview.updatedRoomsCount} update)
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-teal-100">
                      <strong>{importPreview.summary.laboratories}</strong> Labs &amp; CoEs
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-teal-100">
                      <strong>{importPreview.summary.teachingAndLeadershipFaculty}</strong> Faculty +{" "}
                      <strong>{importPreview.summary.supportingStaff}</strong> Supporting
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-700">
                    Duplicates skipped on re-import: <strong>{importPreview.duplicateFacultySkipped}</strong> • Existing demo faculty kept separate: <strong>{importPreview.existingDemoFacultyToKeepSeparate}</strong> • Conflicts flagged: <strong>{importPreview.openConflicts.length}</strong>
                  </div>
                </div>)}
            </div>

            {/* Source Conflicts Review Queue */}
            <div className="bg-white rounded-3xl p-5 border border-amber-200 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600"/>
                Source Conflict Review Queue ({conflicts.filter((c) => c.status === "OPEN").length} open)
              </h2>
              {conflicts.length === 0 ? (<p className="text-xs text-slate-500">
                  No campus source conflicts loaded yet. Run the Real Sahyadri import to populate conflicts (502, 505, 401A/406, 403/B301, 214, wall-plan drift).
                </p>) : (<div className="space-y-3">
                  {conflicts.map((c) => (<div key={c.id} className={`p-4 rounded-2xl border text-xs space-y-2 ${c.status === "OPEN"
                        ? "bg-amber-50/70 border-amber-200"
                        : "bg-emerald-50/60 border-emerald-200"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-[#0f274a]">
                          {c.title}{" "}
                          <span className="font-mono font-normal text-slate-600">
                            ({c.buildingCode} • Room {c.roomNumber})
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === "OPEN"
                        ? "bg-amber-200 text-amber-950"
                        : "bg-emerald-200 text-emerald-950"}`}>
                          {c.status}
                        </span>
                      </div>
                      <p className="text-slate-700">{c.summary}</p>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-700">
                        {c.sources.map((s, idx) => (<li key={idx}>
                            <strong>{s.sourceLabel}</strong> (PDF p.{s.sourcePages.join(", ")}): {s.reportedValue}
                          </li>))}
                      </ul>
                      {c.status === "OPEN" ? (<div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input value={conflictNotes[c.id] ?? ""} onChange={(e) => setConflictNotes({ ...conflictNotes, [c.id]: e.target.value })} placeholder="Resolution note after physical verification..." className="flex-1 rounded-xl border border-amber-300 bg-white px-3 py-1.5"/>
                          <button type="button" onClick={() => resolveCampusConflict({ uid, name: activeName, role: activeRole }, c.id, conflictNotes[c.id] || "Verified onsite by administrator.").then(() => {
                            flash(`Resolved conflict ${c.roomNumber}.`);
                            refreshUsersAndCampus();
                        })} className="px-3.5 py-1.5 rounded-xl bg-[#0f274a] text-white font-semibold shrink-0">
                            Mark Resolved
                          </button>
                        </div>) : (<div className="text-[11px] text-emerald-900">
                          <strong>Resolution:</strong> {c.resolutionNote}
                        </div>)}
                    </div>))}
                </div>)}
            </div>

            {/* Admin Faculty Account Linking Panel */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-teal-600"/>
                    Faculty Account Linking (Duplicate-Protected)
                  </h2>
                  <p className="text-slate-600 mt-0.5">
                    Link a verified Firebase Auth account to an existing faculty record so they can manage only their own availability inside <code>/faculty-portal</code>. Linking never grants privileged roles automatically.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input value={linkFacSearch} onChange={(e) => setLinkFacSearch(e.target.value)} placeholder="Search faculty name or department..." className="rounded-xl border border-slate-300 px-3 py-2"/>
                <input value={linkUserSearch} onChange={(e) => setLinkUserSearch(e.target.value)} placeholder="Filter Firebase account email..." className="rounded-xl border border-slate-300 px-3 py-2"/>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {faculties
                    .filter((f) => !linkFacSearch.trim() || `${f.fullName} ${f.departmentCode} ${f.id}`.toLowerCase().includes(linkFacSearch.trim().toLowerCase()))
                    .slice(0, 40)
                    .map((f) => {
                    const matchedUsers = usersList.filter((u) => !linkUserSearch.trim() || `${u.user?.email || u.membership.email} ${u.user?.fullName || ""}`.toLowerCase().includes(linkUserSearch.trim().toLowerCase()));
                    const linkedUser = f.linkedUid ? usersList.find((u) => u.membership.uid === f.linkedUid) : null;
                    return (<div key={f.id} className="py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-[#0f274a]">
                            {f.fullName} {f.isDemo && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-900">DEMO</span>}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {f.departmentCode} • {f.linkedUid ? `Linked to ${linkedUser?.user?.email || f.linkedUid}` : "Not linked"}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {f.linkedUid ? (<button type="button" onClick={() => handleUnlinkFaculty(f)} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1.5 font-semibold">
                              <Unlink className="w-3 h-3"/> Unlink
                            </button>) : (<>
                              <select value={linkDrafts[f.id] || ""} onChange={(e) => setLinkDrafts({ ...linkDrafts, [f.id]: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 max-w-[220px]">
                                <option value="">Select account...</option>
                                {matchedUsers.map((u) => (<option key={u.membership.uid} value={u.membership.uid}>
                                    {u.user?.email || u.membership.email} ({u.membership.role})
                                  </option>))}
                              </select>
                              <button type="button" onClick={() => handleLinkFaculty(f)} className="inline-flex items-center gap-1 rounded-lg bg-[#0f274a] text-white px-2.5 py-1.5 font-semibold">
                                <Link2 className="w-3 h-3"/> Link
                              </button>
                            </>)}
                        </div>
                      </div>);
                })}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-[#0f274a] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600"/>
                Faculty Cabins ({faculties.length})
              </h2>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {faculties.map((f) => (<div key={f.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#0f274a]">{f.fullName}</div>
                      <div className="text-[11px] text-slate-500">
                        {f.departmentCode} • {f.verificationStatus}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input value={cabinEdits[f.id] ?? f.cabinNumber ?? ""} onChange={(e) => setCabinEdits({ ...cabinEdits, [f.id]: e.target.value })} placeholder="Cabin #" className="rounded-xl border border-slate-300 px-2.5 py-1.5 w-24"/>
                      <button type="button" onClick={() => adminUpdateFacultyRecord({ uid, name: activeName, role: activeRole }, f.id, { cabinNumber: cabinEdits[f.id] || f.cabinNumber, verificationStatus: "VERIFIED" }).then(() => flash("Faculty record saved."))} className="px-2.5 py-1.5 rounded-xl bg-[#0f274a] text-white font-semibold inline-flex items-center gap-1">
                        <Save className="w-3 h-3"/> Save
                      </button>
                    </div>
                  </div>))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-[#0f274a]">
                Campus Rooms ({rooms.length})
              </h2>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {rooms.map((r) => (<div key={r.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#0f274a]">
                        {r.roomNumber} — {r.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {r.floorName} • {r.verificationStatus}
                      </div>
                    </div>
                    {r.verificationStatus !== "VERIFIED" && (<button type="button" onClick={() => adminVerifyOrUpdateRoom({ uid, name: activeName, role: activeRole }, r.id, { verificationStatus: "VERIFIED" }).then(() => {
                        flash("Room marked verified.");
                        refreshUsersAndCampus();
                    })} className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-semibold">
                        Verify
                      </button>)}
                  </div>))}
              </div>
            </div>
            </div>
          </div>)}

        {/* Resources & Announcements */}
        {tab === "CONTENT" && (<div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-2.5">
              <h3 className="text-sm font-bold text-[#0f274a]">Academic Resources Moderation</h3>
              {resources.map((r) => (<div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{r.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {r.uploaderName} • {r.approvalStatus}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => moderateAcademicResource({ uid, name: activeName, role: activeRole }, r.id, "APPROVED", "Approved by admin.")} className="p-1.5 rounded bg-emerald-50 text-emerald-700" title="Approve">
                      <Check className="w-3.5 h-3.5"/>
                    </button>
                    <button type="button" onClick={() => moderateAcademicResource({ uid, name: activeName, role: activeRole }, r.id, "REJECTED", "Rejected by admin.")} className="p-1.5 rounded bg-amber-50 text-amber-700" title="Reject">
                      <XCircle className="w-3.5 h-3.5"/>
                    </button>
                    <button type="button" onClick={() => deleteAcademicResource(uid, r.id)} className="p-1.5 rounded text-rose-600 hover:bg-rose-50" title="Delete">
                      <Trash2 className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                </div>))}
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-2.5">
              <h3 className="text-sm font-bold text-[#0f274a]">Manage Announcements</h3>
              {announcements.map((a) => (<div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="truncate font-medium">{a.title}</span>
                  <button type="button" onClick={() => deleteAnnouncement({ uid, name: activeName, role: activeRole }, a.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                    <Trash2 className="w-3.5 h-3.5"/>
                  </button>
                </div>))}
            </div>
          </div>)}

        {/* Audit Logs */}
        {tab === "AUDIT" && (<div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-[#0f274a]">
              Append-Only Administrative Audit Trail ({auditLogs.length})
            </h2>
            {auditLogs.length === 0 ? (<p className="text-xs text-slate-500">No audit entries recorded yet.</p>) : (<div className="divide-y divide-slate-100 text-xs">
                {auditLogs.map((log) => (<div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <div>
                      <span className="font-bold text-[#0f274a]">{log.action}</span> —{" "}
                      <span>{log.summary}</span>
                      <div className="text-[11px] text-slate-500">
                        Actor: {log.actorName} ({log.actorRole})
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>))}
              </div>)}
          </div>)}
      </div>

      {/* Preview Sample Data Modal */}
      {demoModalOpen && demoPreview && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl space-y-4 text-xs max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#0f274a]">Sample Data Preview</h2>
                <p className="text-slate-600">
                  Real Sahyadri <code>/campus</code> data, real faculty (156), and user accounts are NEVER overwritten or removed.
                </p>
              </div>
              <button type="button" onClick={() => setDemoModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700" aria-label="Close modal">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <p className="font-bold text-amber-950">Records in Seed Bundle ({demoPreview.seedTotal})</p>
                <ul className="mt-1.5 space-y-0.5 text-amber-900">
                  {Object.entries(demoPreview.seedCounts).map(([k, v]) => <li key={k}>{k}: <strong>{v}</strong></li>)}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="font-bold text-[#0f274a]">Currently Live isDemo ({demoPreview.existingDemoTotal})</p>
                <ul className="mt-1.5 space-y-0.5 text-slate-700">
                  {Object.entries(demoPreview.existingDemoCounts).map(([k, v]) => <li key={k}>{k}: <strong>{v}</strong></li>)}
                </ul>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-1">
              <p className="font-bold text-[#0f274a]">Sample Academic Resources:</p>
              <ul className="list-disc list-inside text-slate-600">
                {demoPreview.sampleTitles.resources.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button type="button" disabled={busySeed} onClick={handleRemoveDemoOnly} className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 font-semibold text-rose-800 hover:bg-rose-100">
                Remove Demo Only ({demoPreview.existingDemoTotal})
              </button>
              <button type="button" disabled={busySeed} onClick={() => handleSeedSynthetic("restored")} className="rounded-xl bg-[#0f274a] px-4 py-2 font-semibold text-white hover:bg-[#193b6b]">
                Seed / Restore Sample Data ({demoPreview.seedTotal})
              </button>
            </div>
          </div>
        </div>)}
    </AppShell>);
}
