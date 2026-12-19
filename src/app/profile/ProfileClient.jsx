"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, KeyRound, MailCheck, Save, Shield } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { subscribeAssistanceRequests, subscribeLostFoundItems, subscribeResources, subscribeUserCorrections, subscribeUserReminders, subscribeUserResourceBookmarks, } from "@/lib/rtdb-service";
export function ProfileClient({ user }) {
    const { profile: authProfile, updateProfileSettings, changePasswordWithReauth, completeGoogleStudentEnrollment } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeStudent = authProfile?.studentProfile ?? user.studentProfile;
    const [fullName, setFullName] = useState(authProfile?.fullName || user.fullName);
    const [bio, setBio] = useState(activeStudent?.bio ?? "");
    const [semester, setSemester] = useState(String(activeStudent?.semester ?? 3));
    const [hostelBlock, setHostelBlock] = useState(activeStudent?.hostelBlock ?? "");
    const [notifyAnnouncements, setNotifyAnnouncements] = useState(authProfile?.notifyAnnouncements ?? true);
    const [notifyDeadlines, setNotifyDeadlines] = useState(authProfile?.notifyDeadlines ?? true);
    const [notifyAssistance, setNotifyAssistance] = useState(authProfile?.notifyAssistance ?? true);
    const [notifyLostFound, setNotifyLostFound] = useState(authProfile?.notifyLostFound ?? true);
    const [hideContactDetails, setHideContactDetails] = useState(authProfile?.hideContactDetails ?? true);
    const [saved, setSaved] = useState(false);
    const [saveErr, setSaveErr] = useState(null);
    // Password change state
    const [currentPwd, setCurrentPwd] = useState("");
    const [newPwd, setNewPwd] = useState("");
    const [confirmPwd, setConfirmPwd] = useState("");
    const [pwdBusy, setPwdBusy] = useState(false);
    const [pwdMsg, setPwdMsg] = useState(null);
    const [pwdErr, setPwdErr] = useState(null);
    // Google institutional enrollment state
    const [enrEmail, setEnrEmail] = useState(authProfile?.email || user.email);
    const [enrUsn, setEnrUsn] = useState("");
    const [enrBranch, setEnrBranch] = useState("CS");
    const [enrYear, setEnrYear] = useState(String(new Date().getFullYear()));
    const [enrSem, setEnrSem] = useState("1");
    const [enrType, setEnrType] = useState("DAY_SCHOLAR");
    const [enrBusy, setEnrBusy] = useState(false);
    const [enrMsg, setEnrMsg] = useState(null);
    const [enrErr, setEnrErr] = useState(null);
    const [uploads, setUploads] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [reminders, setReminders] = useState([]);
    const [lostFound, setLostFound] = useState([]);
    const [assistance, setAssistance] = useState([]);
    const [corrections, setCorrections] = useState([]);
    useEffect(() => {
        if (authProfile) {
            setFullName(authProfile.fullName);
            setNotifyAnnouncements(authProfile.notifyAnnouncements);
            setNotifyDeadlines(authProfile.notifyDeadlines);
            setNotifyAssistance(authProfile.notifyAssistance);
            setNotifyLostFound(authProfile.notifyLostFound);
            setHideContactDetails(authProfile.hideContactDetails);
            if (authProfile.studentProfile) {
                setSemester(String(authProfile.studentProfile.semester));
                setHostelBlock(authProfile.studentProfile.hostelBlock ?? "");
                setBio(authProfile.studentProfile.bio ?? "");
            }
        }
    }, [authProfile]);
    useEffect(() => {
        if (!uid)
            return;
        let allResources = [];
        let bmSet = new Set();
        const syncRes = () => {
            setUploads(allResources.filter((r) => r.uploaderUid === uid).slice(0, 10));
            setBookmarks(allResources.filter((r) => bmSet.has(r.id)).slice(0, 10));
        };
        const u1 = subscribeResources((list) => {
            allResources = list;
            syncRes();
        });
        const u2 = subscribeUserResourceBookmarks(uid, (setIds) => {
            bmSet = setIds;
            syncRes();
        });
        const u3 = subscribeUserReminders(uid, (list) => setReminders(list.slice(0, 8)));
        const u4 = subscribeLostFoundItems((list) => setLostFound(list.filter((i) => i.reporterUid === uid).slice(0, 8)));
        const u5 = subscribeAssistanceRequests((list) => setAssistance(list.filter((a) => a.requesterUid === uid || a.helperUid === uid).slice(0, 8)));
        const u6 = subscribeUserCorrections(uid, (list) => setCorrections(list.slice(0, 8)));
        return () => {
            u1();
            u2();
            u3();
            u4();
            u5();
            u6();
        };
    }, [uid]);
    async function handleSave(e) {
        e.preventDefault();
        setSaveErr(null);
        if (fullName.trim().length < 3) {
            setSaveErr("Full name must be at least 3 characters.");
            return;
        }
        if (bio.trim().length > 240) {
            setSaveErr("Biography must be 240 characters or fewer.");
            return;
        }
        const res = await updateProfileSettings({
            fullName: fullName.trim(),
            bio: bio.trim() || null,
            semester: Number(semester),
            hostelBlock: hostelBlock.trim() || null,
            notifyAnnouncements,
            notifyDeadlines,
            notifyAssistance,
            notifyLostFound,
            hideContactDetails,
        });
        if (!res.ok) {
            setSaveErr(res.error || "Failed to save profile settings.");
            return;
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    }
    async function handleChangePassword(e) {
        e.preventDefault();
        setPwdErr(null);
        setPwdMsg(null);
        if (newPwd !== confirmPwd) {
            setPwdErr("New password and confirmation do not match.");
            return;
        }
        setPwdBusy(true);
        try {
            const res = await changePasswordWithReauth(currentPwd, newPwd);
            if (!res.ok) {
                setPwdErr(res.error || "Unable to change password.");
                return;
            }
            setCurrentPwd("");
            setNewPwd("");
            setConfirmPwd("");
            setPwdMsg("Password updated securely.");
        }
        finally {
            setPwdBusy(false);
        }
    }
    async function handleCompleteEnrollment(e) {
        e.preventDefault();
        setEnrErr(null);
        setEnrMsg(null);
        setEnrBusy(true);
        try {
            const res = await completeGoogleStudentEnrollment({
                fullName: fullName.trim(),
                institutionalEmail: enrEmail.trim().toLowerCase(),
                usn: enrUsn.trim().toUpperCase(),
                branch: enrBranch,
                admissionYear: Number(enrYear),
                semester: Number(enrSem),
                studentType: enrType,
                hostelBlock: enrType === "HOSTEL" ? hostelBlock.trim() || "Boys Hostel" : null,
            });
            if (!res.ok) {
                setEnrErr(res.error || "Enrollment validation failed.");
                return;
            }
            setEnrMsg("Institutional student enrollment completed.");
        }
        finally {
            setEnrBusy(false);
        }
    }
    return (<AppShell user={user} title="Profile & Settings" subtitle="Manage student details, notification preferences, privacy controls, and Firebase-persisted campus activity.">
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0f274a]">Account Details</h2>
            <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-[11px] font-bold">
              {authProfile?.role || user.role} • {authProfile?.membershipStatus || "PENDING"}
            </span>
          </div>

          {saveErr && (<div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              {saveErr}
            </div>)}

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">College Email</label>
              <input disabled value={authProfile?.email || user.email} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"/>
            </div>
            {activeStudent && (<>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">USN</label>
                  <input disabled value={activeStudent.usn} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Branch &amp; Type
                  </label>
                  <input disabled value={`${activeStudent.branch} • ${activeStudent.studentType === "HOSTEL" ? "Hostel Student" : "Day Scholar"}`} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Semester
                  </label>
                  <select value={semester} onChange={(e) => setSemester(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (<option key={s} value={s}>
                        Semester {s}
                      </option>))}
                  </select>
                </div>
                {activeStudent.studentType === "HOSTEL" && (<div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Hostel Block
                    </label>
                    <input value={hostelBlock} onChange={(e) => setHostelBlock(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"/>
                  </div>)}
              </>)}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-600">Short Biography</label>
                <span className="text-[11px] text-slate-400">{bio.length}/240</span>
              </div>
              <textarea value={bio} maxLength={240} rows={3} onChange={(e) => setBio(e.target.value)} placeholder="Optional campus interests, project focus, or clubs..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none"/>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-[#0f274a]">Notification &amp; Privacy Settings</h3>
            {[
            {
                label: "In-app announcement alerts",
                checked: notifyAnnouncements,
                set: setNotifyAnnouncements,
            },
            {
                label: "Deadline reminder countdown alerts",
                checked: notifyDeadlines,
                set: setNotifyDeadlines,
            },
            {
                label: "Hostel–Day Scholar assistance updates",
                checked: notifyAssistance,
                set: setNotifyAssistance,
            },
            {
                label: "Lost & Found claim notifications",
                checked: notifyLostFound,
                set: setNotifyLostFound,
            },
            {
                label: "Mask personal phone numbers in Lost & Found posts (Privacy Guard)",
                checked: hideContactDetails,
                set: setHideContactDetails,
            },
        ].map((toggle) => (<label key={toggle.label} className="flex items-center gap-2.5 text-xs text-slate-700">
                <input type="checkbox" checked={toggle.checked} onChange={(e) => toggle.set(e.target.checked)} className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"/>
                <span>{toggle.label}</span>
              </label>))}
          </div>

          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-sm font-semibold transition">
            {saved ? <Check className="w-4 h-4 text-teal-300"/> : <Save className="w-4 h-4"/>}
            {saved ? "Preferences Saved" : "Save Settings"}
          </button>
        </form>

        {/* Security & Google Institutional Enrollment */}
        <section className="lg:col-span-6 space-y-5">
          {authProfile?.membershipStatus === "PENDING_ENROLLMENT" && (<form onSubmit={handleCompleteEnrollment} className="bg-amber-50/70 rounded-3xl p-6 border border-amber-200 shadow-xs space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <MailCheck className="w-4 h-4 text-amber-700"/>
                <h3 className="text-sm font-bold text-[#0f274a]">Complete Institutional Student Enrollment</h3>
              </div>
              <p className="text-slate-700">
                Link your verified <code>@sahyadri.edu.in</code> Google account to your USN to activate full student access.
              </p>
              {enrErr && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-800">{enrErr}</div>}
              {enrMsg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800 font-semibold">{enrMsg}</div>}
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input required value={enrEmail} onChange={(e) => setEnrEmail(e.target.value)} placeholder="name.cs24@sahyadri.edu.in" className="rounded-xl border border-amber-300 bg-white px-3 py-2"/>
                <input required value={enrUsn} onChange={(e) => setEnrUsn(e.target.value)} placeholder="4SF24CS001" className="rounded-xl border border-amber-300 bg-white px-3 py-2 uppercase"/>
                <select value={enrBranch} onChange={(e) => setEnrBranch(e.target.value)} className="rounded-xl border border-amber-300 bg-white px-3 py-2">
                  {["CS", "IS", "EC", "ME", "CV", "AI", "RA", "MB"].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <input type="number" min={2018} max={2030} value={enrYear} onChange={(e) => setEnrYear(e.target.value)} placeholder="Admission Year" className="rounded-xl border border-amber-300 bg-white px-3 py-2"/>
                <select value={enrSem} onChange={(e) => setEnrSem(e.target.value)} className="rounded-xl border border-amber-300 bg-white px-3 py-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
                </select>
                <select value={enrType} onChange={(e) => setEnrType(e.target.value)} className="rounded-xl border border-amber-300 bg-white px-3 py-2">
                  <option value="DAY_SCHOLAR">Day Scholar</option>
                  <option value="HOSTEL">Hostel Student</option>
                </select>
              </div>
              <button type="submit" disabled={enrBusy} className="rounded-xl bg-[#0f274a] px-4 py-2 text-white font-semibold disabled:opacity-60">
                {enrBusy ? "Validating..." : "Verify & Enroll"}
              </button>
            </form>)}

          <form onSubmit={handleChangePassword} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-700"/>
              <h3 className="text-sm font-bold text-[#0f274a]">Change Password (Reauthentication Required)</h3>
            </div>
            <p className="text-slate-500">
              For security, email/password accounts must verify the current password before updating. Google-only accounts manage passwords in Google Account settings.
            </p>
            {pwdErr && <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-800">{pwdErr}</div>}
            {pwdMsg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800 font-semibold">{pwdMsg}</div>}
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input type="password" required value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} placeholder="Current password" className="rounded-xl border border-slate-300 px-3 py-2"/>
              <input type="password" required minLength={8} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New password (8+)" className="rounded-xl border border-slate-300 px-3 py-2"/>
              <input type="password" required minLength={8} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="Confirm new" className="rounded-xl border border-slate-300 px-3 py-2"/>
            </div>
            <button type="submit" disabled={pwdBusy} className="rounded-xl bg-[#0f274a] hover:bg-[#17396b] px-4 py-2 text-white font-semibold disabled:opacity-60">
              {pwdBusy ? "Updating..." : "Update Password"}
            </button>
          </form>
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0f274a]">Bookmarked &amp; Uploaded Resources</h3>
              <Link href="/resources" className="text-xs font-semibold text-teal-700 hover:underline">
                Open Library
              </Link>
            </div>
            <div className="text-xs text-slate-600 space-y-1.5">
              {uploads.length === 0 && bookmarks.length === 0 ? (<p>No uploads or bookmarks recorded yet.</p>) : (<>
                  {uploads.map((u) => (<div key={u.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      Uploaded: <strong>{u.title}</strong> ({u.subject}) • {u.approvalStatus}
                    </div>))}
                  {bookmarks.map((b) => (<div key={b.id} className="p-2.5 rounded-xl bg-teal-50/50 border border-teal-100">
                      Bookmarked: <strong>{b.title}</strong>
                    </div>))}
                </>)}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#0f274a]">
              Reminders, Lost &amp; Found, Assistance &amp; Corrections
            </h3>
            <div className="text-xs text-slate-600 space-y-1.5">
              {reminders.length === 0 &&
            lostFound.length === 0 &&
            assistance.length === 0 &&
            corrections.length === 0 ? (<p>No personal reminders, posts, or correction reports yet.</p>) : (<>
                  {reminders.map((r) => (<div key={r.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                      <span>Reminder: {r.title}</span>
                      <span className="font-semibold">{r.isCompleted ? "Done" : "Pending"}</span>
                    </div>))}
                  {lostFound.map((l) => (<div key={l.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                      <span>
                        {l.type}: {l.title}
                      </span>
                      <span className="font-semibold">{l.status}</span>
                    </div>))}
                  {assistance.map((a) => (<div key={a.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                      <span>Assistance: {a.itemName}</span>
                      <span className="font-semibold">{a.status}</span>
                    </div>))}
                  {corrections.map((c) => (<div key={c.id} className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 flex justify-between">
                      <span>Correction: {c.targetLabel}</span>
                      <span className="font-semibold">{c.status}</span>
                    </div>))}
                </>)}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2">
              <Shield className="w-3.5 h-3.5 text-teal-600"/>
              <span>
                Editable profile fields live in <code>users/{uid}</code>; protected roles &amp; membership status remain isolated in <code>memberships/{uid}</code>.
              </span>
            </div>
          </div>
        </section>
      </div>
    </AppShell>);
}
