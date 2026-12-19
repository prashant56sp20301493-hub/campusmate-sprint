"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Megaphone, Pencil, Pin, Plus, Search, Trash2, X, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CorrectionModal } from "@/components/CorrectionModal";
import { useAuth } from "@/context/AuthContext";
import { createAnnouncement, deleteAnnouncement, formatRtdbError, markAnnouncementRead, subscribeAnnouncementReads, subscribeAnnouncements, updateAnnouncement, } from "@/lib/rtdb-service";
const CATEGORIES = [
    { value: "ACADEMIC", label: "Academic" },
    { value: "EXAMINATION", label: "Examination" },
    { value: "DEPARTMENT", label: "Department" },
    { value: "PLACEMENT", label: "Placement" },
    { value: "COLLEGE_EVENTS", label: "College Events" },
    { value: "CLUBS_ACTIVITIES", label: "Clubs & Activities" },
    { value: "GENERAL_NOTICES", label: "General Notices" },
];
export function AnnouncementsClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeRole = authProfile?.role || user.role;
    const activeName = authProfile?.fullName || user.fullName;
    const canPublish = activeRole === "FACULTY" || activeRole === "ADMIN";
    const [items, setItems] = useState([]);
    const [readSet, setReadSet] = useState(new Set());
    const [category, setCategory] = useState("ALL");
    const [q, setQ] = useState("");
    const [selected, setSelected] = useState(null);
    const [composeOpen, setComposeOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [correctionTarget, setCorrectionTarget] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [form, setForm] = useState({
        title: "",
        category: "ACADEMIC",
        department: "ALL",
        content: "",
        isPinned: false,
    });
    useEffect(() => {
        if (!uid)
            return;
        const onErr = (err) => setErrorMsg(formatRtdbError(err, "Failed to load announcements."));
        const u1 = subscribeAnnouncements((list) => {
            setItems(list);
            setErrorMsg(null);
        }, onErr);
        const u2 = subscribeAnnouncementReads(uid, (ids) => setReadSet(ids), onErr);
        return () => {
            u1();
            u2();
        };
    }, [uid]);
    async function openDetails(item) {
        setSelected(item);
        if (!readSet.has(item.id)) {
            await markAnnouncementRead(uid, item.id).catch(() => { });
        }
    }
    function openCompose() {
        setEditing(null);
        setForm({ title: "", category: "ACADEMIC", department: "ALL", content: "", isPinned: false });
        setComposeOpen(true);
    }
    function openEdit(item) {
        setEditing(item);
        setForm({
            title: item.title,
            category: item.category,
            department: item.department,
            content: item.content,
            isPinned: item.isPinned,
        });
        setComposeOpen(true);
    }
    async function saveAnnouncement(e) {
        e.preventDefault();
        setErrorMsg(null);
        try {
            if (editing) {
                await updateAnnouncement(editing.id, form);
            }
            else {
                await createAnnouncement({ uid, name: activeName, role: activeRole, isDemo: Boolean(authProfile?.isDemo) }, form);
            }
            setComposeOpen(false);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err, "Unable to save announcement."));
        }
    }
    async function togglePin(item) {
        try {
            await updateAnnouncement(item.id, { isPinned: !item.isPinned });
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err));
        }
    }
    async function removeItem(id) {
        try {
            await deleteAnnouncement({ uid, name: activeName, role: activeRole }, id);
            if (selected?.id === id)
                setSelected(null);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err));
        }
    }
    const qLower = q.trim().toLowerCase();
    const displayed = items.filter((item) => {
        if (category !== "ALL" && item.category !== category)
            return false;
        if (qLower &&
            !`${item.title} ${item.content} ${item.department}`.toLowerCase().includes(qLower)) {
            return false;
        }
        return true;
    });
    return (<AppShell user={user} title="College Announcements" subtitle="Real-time college, department, and examination notices backed by Firebase Realtime Database.">
      <div className="space-y-5">
        {errorMsg && (<div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800">
            {errorMsg}
          </div>)}

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="flex-1 flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white">
              <Search className="w-4 h-4 text-slate-400"/>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search announcements or department notices..." className="w-full bg-transparent text-sm focus:outline-none"/>
            </div>

            {canPublish && (<button type="button" onClick={openCompose} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-sm font-semibold transition">
                <Plus className="w-4 h-4"/>
                Publish Announcement
              </button>)}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setCategory("ALL")} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${category === "ALL"
            ? "bg-[#0f274a] text-white border-[#0f274a]"
            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
              All Categories
            </button>
            {CATEGORIES.map((c) => (<button key={c.value} type="button" onClick={() => setCategory(c.value)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${category === c.value
                ? "bg-teal-600 text-white border-teal-600"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                {c.label}
              </button>))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Announcement Feed */}
          <div className="lg:col-span-7 space-y-3">
            {displayed.length === 0 ? (<div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                No announcements found in this category.
              </div>) : (displayed.map((item) => {
            const isRead = readSet.has(item.id);
            return (<button key={item.id} type="button" onClick={() => openDetails(item)} className={`w-full text-left bg-white rounded-2xl p-5 border transition shadow-xs ${selected?.id === item.id
                    ? "border-teal-500 ring-2 ring-teal-500/20"
                    : "border-slate-200 hover:border-teal-300"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        {item.isPinned && (<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                            <Pin className="w-3 h-3"/> Pinned
                          </span>)}
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 font-bold">
                          {CATEGORIES.find((c) => c.value === item.category)?.label || item.category}
                        </span>
                        {item.isDemo && (<span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                            Sample Demo Notice
                          </span>)}
                      </div>
                      <span className={`inline-flex items-center gap-1 font-semibold ${isRead ? "text-slate-400" : "text-teal-700"}`}>
                        {isRead ? (<>
                            <CheckCircle2 className="w-3.5 h-3.5"/> Read
                          </>) : (<>
                            <span className="h-2 w-2 rounded-full bg-teal-600"/> Unread
                          </>)}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#0f274a] mt-2">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.content}</p>
                    <div className="text-[11px] text-slate-400 mt-3 flex justify-between">
                      <span>
                        Posted by {item.authorName}
                        {item.department ? ` • ${item.department}` : ""}
                      </span>
                      <span>{new Date(item.publishedAt).toLocaleDateString("en-IN")}</span>
                    </div>
                  </button>);
        }))}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-5">
            {selected ? (<div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs sticky top-24 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
                    <Megaphone className="w-3.5 h-3.5"/>
                    {CATEGORIES.find((c) => c.value === selected.category)?.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setCorrectionTarget(selected)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-[11px] font-semibold">
                      <AlertTriangle className="w-3 h-3"/> Report Correction
                    </button>
                    {canPublish && (selected.authorUid === uid || activeRole === "ADMIN") && (<>
                        <button type="button" onClick={() => openEdit(selected)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" title="Edit announcement">
                          <Pencil className="w-4 h-4"/>
                        </button>
                        <button type="button" onClick={() => togglePin(selected)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" title="Toggle pin">
                          <Pin className="w-4 h-4"/>
                        </button>
                        <button type="button" onClick={() => removeItem(selected.id)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50" title="Delete announcement">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </>)}
                  </div>
                </div>

                <h2 className="text-xl font-bold text-[#0f274a]">{selected.title}</h2>
                <div className="text-xs text-slate-500 border-b border-slate-100 pb-3">
                  Published {new Date(selected.publishedAt).toLocaleString("en-IN")} by{" "}
                  <strong>{selected.authorName}</strong>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selected.content}
                </p>
              </div>) : (<div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-sm text-slate-500">
                Select any announcement on the left to read its full notice details.
              </div>)}
          </div>
        </div>
      </div>

      {/* Compose / Edit Modal */}
      {composeOpen && (<div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={saveAnnouncement} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0f274a]">
                {editing ? "Edit Announcement" : "Publish Announcement"}
              </h3>
              <button type="button" onClick={() => setComposeOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input required minLength={4} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter clear notice title..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                    {CATEGORIES.map((c) => (<option key={c.value} value={c.value}>
                        {c.label}
                      </option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department / Scope
                  </label>
                  <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="ALL, CSE, ISE, ECE..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Content</label>
                <textarea required minLength={10} rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write announcement details..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"/>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}/>
                Pin as important announcement
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setComposeOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#0f274a] text-white text-xs font-semibold">
                {editing ? "Update Notice" : "Publish Notice"}
              </button>
            </div>
          </form>
        </div>)}

      {correctionTarget && (<CorrectionModal open={Boolean(correctionTarget)} onClose={() => setCorrectionTarget(null)} reporter={{ uid, name: activeName }} targetType="ANNOUNCEMENT" targetId={correctionTarget.id} targetLabel={correctionTarget.title}/>)}
    </AppShell>);
}
