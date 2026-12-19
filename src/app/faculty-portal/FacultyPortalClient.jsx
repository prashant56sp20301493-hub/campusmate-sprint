"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Megaphone,
  Radio,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import {
  deleteAnnouncement,
  formatRtdbError,
  moderateAcademicResource,
  subscribeAnnouncements,
  subscribeFacultyDirectory,
  subscribeNotifications,
  subscribeResources,
  updateFacultyAvailability,
} from "@/lib/rtdb-service";

const STATUS_OPTIONS = [
  { key: "AVAILABLE_IN_CABIN", label: "Available" },
  { key: "AVAILABLE_FOR_CONSULTATION", label: "Available for Consultation" },
  { key: "IN_CLASS", label: "In Class" },
  { key: "IN_LABORATORY", label: "In Laboratory" },
  { key: "BUSY_IN_MEETING", label: "In Meeting" },
  { key: "BUSY", label: "Busy" },
  { key: "ON_LEAVE", label: "On Leave" },
  { key: "AWAY_FROM_CABIN", label: "Not Available" },
  { key: "UNKNOWN", label: "Status not updated" },
];

export function FacultyPortalClient({ user }) {
  const { profile: authProfile } = useAuth();
  const uid = authProfile?.uid || user.id;
  const activeName = authProfile?.fullName || user.fullName;
  const activeRole = authProfile?.role || user.role;

  const [faculties, setFaculties] = useState([]);
  const [resources, setResources] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [noticeMsg, setNoticeMsg] = useState(null);

  const [availForm, setAvailForm] = useState({
    status: "AVAILABLE_IN_CABIN",
    currentLocation: "",
    consultationHours: "",
    customNote: "",
    isVisible: true,
    expiresInMinutes: "180",
  });
  const [savingAvail, setSavingAvail] = useState(false);

  function flash(msg) {
    setNoticeMsg(msg);
    setTimeout(() => setNoticeMsg(null), 3500);
  }

  useEffect(() => {
    const onErr = (err) => setErrorMsg(formatRtdbError(err));
    const u1 = subscribeFacultyDirectory(setFaculties, onErr);
    const u2 = subscribeResources(setResources, onErr);
    const u3 = subscribeAnnouncements(setAnnouncements, onErr);
    const u4 = subscribeNotifications(uid, setNotifications, () => {});
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [uid]);

  const linkedFaculty = faculties.find((f) => f.linkedUid === uid) || null;
  const staffCategory =
    linkedFaculty?.roleCategory ||
    (activeRole === "ADMIN" ? "ADMIN" : activeRole === "FACULTY" ? "FACULTY" : "STAFF");

  useEffect(() => {
    if (!linkedFaculty?.availability) return;
    setAvailForm((prev) => ({
      ...prev,
      status: linkedFaculty.availability.status || "UNKNOWN",
      currentLocation: linkedFaculty.availability.currentLocation || "",
      consultationHours:
        linkedFaculty.availability.consultationHours || linkedFaculty.consultationHours || "",
      customNote: linkedFaculty.availability.customNote || "",
      isVisible: Boolean(linkedFaculty.availability.isVisible),
    }));
  }, [linkedFaculty?.id, linkedFaculty?.availability]);

  async function handleSaveAvailability(e) {
    e.preventDefault();
    if (!linkedFaculty) return;
    setSavingAvail(true);
    setErrorMsg(null);
    try {
      await updateFacultyAvailability(uid, linkedFaculty.id, {
        status: availForm.status,
        currentLocation: availForm.currentLocation,
        consultationHours: availForm.consultationHours,
        customNote: availForm.customNote,
        isVisible: availForm.isVisible,
        expiresInMinutes: Number(availForm.expiresInMinutes),
      });
      flash("Live availability published to students.");
    } catch (err) {
      setErrorMsg(formatRtdbError(err, "Unable to update availability."));
    } finally {
      setSavingAvail(false);
    }
  }

  const pendingResources = resources.filter((r) => r.approvalStatus === "PENDING");
  const unreadNotifs = notifications.filter((n) => !n.isRead);

  return (
    <AppShell
      user={user}
      allowedRoles={["FACULTY", "ADMIN"]}
      title="Faculty & Staff Portal"
      subtitle="Manage your profile, real-time availability, consultation hours, academic resources, announcements, and notifications."
    >
      <div className="space-y-6">
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {noticeMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{noticeMsg}</span>
          </div>
        )}

        {/* Faculty Profile & Role Summary */}
        <section className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0f274a] text-lg font-bold text-white">
                  <UserCheck className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#0f274a]">
                      {linkedFaculty?.fullName || activeName}
                    </h2>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                      {staffCategory}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {linkedFaculty
                      ? `${linkedFaculty.designation} • ${linkedFaculty.departmentName}`
                      : activeRole === "ADMIN"
                      ? "System Administrator (Unlinked to a directory card)"
                      : "Authenticated Staff Account (Ask an Admin to link your directory record)"}
                  </p>
                </div>
              </div>
              {activeRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f274a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#193b6b]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Open Admin Console
                </Link>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200">
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-teal-700" /> Verified Office / Cabin
                </span>
                <p className="mt-1 font-bold text-[#0f274a]">
                  {linkedFaculty?.cabinNumber ||
                    linkedFaculty?.roomNumber ||
                    "Not listed on PDF board"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {linkedFaculty?.buildingName || "Main Building"}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200">
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-blue-700" /> Consultation Hours
                </span>
                <p className="mt-1 font-bold text-[#0f274a]">
                  {availForm.consultationHours ||
                    linkedFaculty?.consultationHours ||
                    "Not published yet"}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200">
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Bell className="h-3.5 w-3.5 text-amber-600" /> Unread Alerts
                </span>
                <p className="mt-1 font-bold text-[#0f274a]">{unreadNotifs.length}</p>
                <Link href="/notifications" className="text-[11px] font-semibold text-teal-700 hover:underline">
                  View all notifications →
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-3 text-xs">
            <h3 className="text-sm font-bold text-[#0f274a]">Role-Specific Shortcuts</h3>
            <div className="grid gap-2">
              <Link href="/resources" className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 font-semibold text-[#0f274a] hover:bg-slate-50">
                <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-teal-700" /> Academic Resources</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">{pendingResources.length} pending</span>
              </Link>
              <Link href="/announcements" className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 font-semibold text-[#0f274a] hover:bg-slate-50">
                <span className="inline-flex items-center gap-2"><Megaphone className="h-4 w-4 text-blue-700" /> Announcements</span>
                <span className="text-slate-500">{announcements.length} total</span>
              </Link>
              <Link href="/faculty" className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 font-semibold text-[#0f274a] hover:bg-slate-50">
                <span className="inline-flex items-center gap-2"><UserCheck className="h-4 w-4 text-[#0f274a]" /> Full Faculty Directory</span>
                <span className="text-slate-500">→</span>
              </Link>
              <Link href="/profile" className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 font-semibold text-[#0f274a] hover:bg-slate-50">
                <span>Profile &amp; Password Settings</span>
                <span className="text-slate-500">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Real-Time Availability Control Panel */}
        <section className="rounded-3xl bg-[#0f274a] p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
                <Radio className="h-3.5 w-3.5" /> Real-Time Availability Management
              </span>
              <h2 className="mt-0.5 text-lg font-bold">
                {linkedFaculty ? linkedFaculty.fullName : "No Linked Faculty Record Yet"}
              </h2>
            </div>
            {linkedFaculty && (
              <label className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={availForm.isVisible}
                  onChange={(e) => setAvailForm({ ...availForm, isVisible: e.target.checked })}
                />
                Visible to students
              </label>
            )}
          </div>

          {!linkedFaculty ? (
            <p className="mt-3 rounded-2xl bg-white/10 p-4 text-xs leading-relaxed text-slate-200">
              Your account does not currently have a linked directory profile. An Administrator can
              link your verified Firebase account to your faculty record inside{" "}
              <Link href="/admin" className="font-semibold text-teal-300 underline">
                Admin Console → Campus &amp; Faculty → Account Linking
              </Link>
              . Directory cards never auto-link by name or email.
            </p>
          ) : (
            <form onSubmit={handleSaveAvailability} className="mt-4 space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Status</label>
                  <select
                    value={availForm.status}
                    onChange={(e) => setAvailForm({ ...availForm, status: e.target.value })}
                    className="w-full rounded-xl bg-white px-3 py-2 font-semibold text-slate-900"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Current Location</label>
                  <input
                    value={availForm.currentLocation}
                    onChange={(e) => setAvailForm({ ...availForm, currentLocation: e.target.value })}
                    placeholder="e.g. Room 039 / Lab 213"
                    className="w-full rounded-xl bg-white px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">
                    Consultation Hours
                  </label>
                  <input
                    value={availForm.consultationHours}
                    onChange={(e) =>
                      setAvailForm({ ...availForm, consultationHours: e.target.value })
                    }
                    placeholder="e.g. Mon–Fri 2:00 PM – 4:00 PM"
                    className="w-full rounded-xl bg-white px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-300">Auto-Expire After</label>
                  <select
                    value={availForm.expiresInMinutes}
                    onChange={(e) =>
                      setAvailForm({ ...availForm, expiresInMinutes: e.target.value })
                    }
                    className="w-full rounded-xl bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="60">1 hour</option>
                    <option value="180">3 hours</option>
                    <option value="480">8 hours</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  value={availForm.customNote}
                  onChange={(e) => setAvailForm({ ...availForm, customNote: e.target.value })}
                  placeholder="Optional status message for students..."
                  className="flex-1 rounded-xl bg-white px-3 py-2 text-slate-900"
                />
                <button
                  type="submit"
                  disabled={savingAvail}
                  className="rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-bold text-[#0f274a] transition hover:bg-teal-400 disabled:opacity-60"
                >
                  {savingAvail ? "Publishing..." : "Publish Availability"}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Pending Academic Resource Moderation & Recent Announcements */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0f274a]">
                Pending Resource Approvals ({pendingResources.length})
              </h3>
              <Link href="/resources" className="text-xs font-semibold text-teal-700 hover:underline">
                Open Library
              </Link>
            </div>
            {pendingResources.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
                All submitted academic resources are reviewed.
              </p>
            ) : (
              <div className="space-y-2">
                {pendingResources.slice(0, 6).map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#0f274a]">{res.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {res.branch} Sem {res.semester} • {res.uploaderName}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          moderateAcademicResource(
                            { uid, name: activeName, role: activeRole },
                            res.id,
                            "APPROVED",
                            "Approved via Faculty Portal."
                          ).then(() => flash("Resource approved."))
                        }
                        className="rounded-lg bg-emerald-100 p-1.5 text-emerald-800 hover:bg-emerald-200"
                        title="Approve"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          moderateAcademicResource(
                            { uid, name: activeName, role: activeRole },
                            res.id,
                            "REJECTED",
                            "Needs revision."
                          ).then(() => flash("Resource rejected."))
                        }
                        className="rounded-lg bg-amber-100 p-1.5 text-amber-800 hover:bg-amber-200"
                        title="Reject"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0f274a]">
                Recent Announcements ({announcements.length})
              </h3>
              <Link href="/announcements" className="text-xs font-semibold text-teal-700 hover:underline">
                Compose / Edit
              </Link>
            </div>
            {announcements.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-500">
                No announcements published yet.
              </p>
            ) : (
              <div className="space-y-2">
                {announcements.slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#0f274a]">{a.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {a.category} • {a.department}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteAnnouncement({ uid, name: activeName, role: activeRole }, a.id).then(
                          () => flash("Announcement deleted.")
                        )
                      }
                      className="shrink-0 rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete announcement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
