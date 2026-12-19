"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, Calendar as CalendarIcon, CheckCircle2, Circle, Clock, Pencil, Plus, Trash2, X, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { createReminder, deleteReminder, formatRtdbError, subscribeUserReminders, updateReminder, } from "@/lib/rtdb-service";
const REMINDER_CATEGORIES = [
    { value: "ASSIGNMENT", label: "Assignment" },
    { value: "LAB_SUBMISSION", label: "Laboratory Submission" },
    { value: "PROJECT_SUBMISSION", label: "Project Submission" },
    { value: "INTERNAL_EXAM", label: "Internal Examination" },
    { value: "SEMESTER_EXAM", label: "Semester Examination" },
    { value: "EVENT_REGISTRATION", label: "Event Registration" },
    { value: "PERSONAL", label: "Personal Reminder" },
];
const PRIORITY_STYLES = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-blue-50 text-blue-800",
    HIGH: "bg-amber-50 text-amber-800 border border-amber-200",
    URGENT: "bg-rose-50 text-rose-800 border border-rose-200",
};
export function RemindersClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const [reminders, setReminders] = useState([]);
    const [subjectFilter, setSubjectFilter] = useState("ALL");
    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        title: "",
        subject: "",
        description: "",
        category: "ASSIGNMENT",
        priority: "HIGH",
        dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16),
    });
    useEffect(() => {
        if (!uid)
            return;
        setLoading(true);
        const unsub = subscribeUserReminders(uid, (list) => {
            setReminders(list);
            setLoading(false);
            setErrorMsg(null);
        }, (err) => {
            setErrorMsg(formatRtdbError(err, "Unable to load reminders."));
            setLoading(false);
        });
        return () => unsub();
    }, [uid]);
    function openCreate() {
        setEditingId(null);
        setForm({
            title: "",
            subject: "",
            description: "",
            category: "ASSIGNMENT",
            priority: "HIGH",
            dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16),
        });
        setModalOpen(true);
    }
    function openEdit(r) {
        setEditingId(r.id);
        setForm({
            title: r.title,
            subject: r.subject,
            description: r.description || "",
            category: r.category,
            priority: r.priority,
            dueDate: new Date(r.dueDate).toISOString().slice(0, 16),
        });
        setModalOpen(true);
    }
    async function handleSave(e) {
        e.preventDefault();
        setErrorMsg(null);
        try {
            if (editingId) {
                await updateReminder(uid, editingId, {
                    title: form.title,
                    subject: form.subject,
                    description: form.description || null,
                    category: form.category,
                    priority: form.priority,
                    dueDate: new Date(form.dueDate).toISOString(),
                });
            }
            else {
                await createReminder(uid, {
                    title: form.title,
                    subject: form.subject,
                    description: form.description || null,
                    category: form.category,
                    priority: form.priority,
                    dueDate: form.dueDate,
                    isDemo: Boolean(authProfile?.isDemo),
                });
            }
            setModalOpen(false);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err, "Failed to save reminder."));
        }
    }
    async function toggleComplete(item) {
        try {
            await updateReminder(uid, item.id, { isCompleted: !item.isCompleted });
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err));
        }
    }
    async function removeReminder(id) {
        try {
            await deleteReminder(uid, id);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err));
        }
    }
    const subjects = Array.from(new Set(reminders.map((r) => r.subject))).sort();
    const filtered = reminders.filter((r) => {
        if (subjectFilter !== "ALL" && r.subject !== subjectFilter)
            return false;
        if (priorityFilter !== "ALL" && r.priority !== priorityFilter)
            return false;
        return true;
    });
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDay = new Date(year, month, 1).getDay();
    const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(now);
    return (<AppShell user={user} title="Deadline Reminders & Academic Planner" subtitle="Private per-student deadlines stored in Firebase Realtime Database with real-time countdowns and monthly calendar.">
      <div className="space-y-6">
        {errorMsg && (<div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800">
            {errorMsg}
          </div>)}

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Subjects</option>
              {subjects.map((s) => (<option key={s} value={s}>
                  {s}
                </option>))}
            </select>

            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Priorities</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-sm font-semibold transition">
            <Plus className="w-4 h-4"/>
            Add Reminder
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Task List */}
          <section className="lg:col-span-7 space-y-3">
            {loading ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                Loading your reminders...
              </div>) : filtered.length === 0 ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No deadline reminders yet. Add an assignment, lab submission, or exam reminder!
              </div>) : (filtered.map((item) => {
            const due = new Date(item.dueDate);
            const diffDays = Math.ceil((due.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            const overdue = !item.isCompleted && due.getTime() < Date.now();
            return (<article key={item.id} className={`bg-white rounded-2xl p-4 sm:p-5 border shadow-xs flex items-start justify-between gap-4 transition ${item.isCompleted
                    ? "border-slate-200 opacity-70"
                    : overdue
                        ? "border-rose-300 bg-rose-50/20"
                        : "border-slate-200"}`}>
                    <div className="flex items-start gap-3 min-w-0">
                      <button type="button" onClick={() => toggleComplete(item)} aria-label="Toggle reminder completion" className="mt-0.5 text-teal-600 hover:scale-105 transition shrink-0">
                        {item.isCompleted ? (<CheckCircle2 className="w-5 h-5 text-teal-600"/>) : (<Circle className="w-5 h-5 text-slate-400"/>)}
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${PRIORITY_STYLES[item.priority]}`}>
                            {item.priority}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            {item.subject}
                          </span>
                          <span className="text-slate-400">
                            {REMINDER_CATEGORIES.find((c) => c.value === item.category)?.label}
                          </span>
                        </div>
                        <h3 className={`text-sm sm:text-base font-bold ${item.isCompleted ? "line-through text-slate-500" : "text-[#0f274a]"}`}>
                          {item.title}
                        </h3>
                        {item.description && (<p className="text-xs text-slate-600">{item.description}</p>)}
                        <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="w-3.5 h-3.5"/>
                            {due.toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                })}
                          </span>
                          {!item.isCompleted && (<span className={`inline-flex items-center gap-1 font-bold ${overdue
                        ? "text-rose-600"
                        : diffDays <= 2
                            ? "text-amber-600"
                            : "text-teal-700"}`}>
                              {overdue && <AlertTriangle className="w-3.5 h-3.5"/>}
                              {overdue
                        ? "Overdue"
                        : diffDays === 0
                            ? "Due today"
                            : `${diffDays} day(s) remaining`}
                            </span>)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => openEdit(item)} aria-label="Edit reminder" className="p-2 rounded-lg text-slate-400 hover:text-[#0f274a] hover:bg-slate-100">
                        <Pencil className="w-4 h-4"/>
                      </button>
                      <button type="button" onClick={() => removeReminder(item.id)} aria-label="Delete reminder" className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    </div>
                  </article>);
        }))}
          </section>

          {/* Monthly Calendar View */}
          <section className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs h-fit">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-teal-600"/>
                <h2 className="text-base font-bold text-[#0f274a]">{monthLabel}</h2>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Calendar View</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (<div key={d}>{d}</div>))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: startDay }).map((_, idx) => (<div key={`empty-${idx}`} className="h-12 rounded-xl"/>))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dayTasks = reminders.filter((r) => {
                const dt = new Date(r.dueDate);
                return (dt.getFullYear() === year &&
                    dt.getMonth() === month &&
                    dt.getDate() === dayNum);
            });
            const isToday = dayNum === now.getDate();
            return (<div key={dayNum} className={`h-12 rounded-xl border p-1 flex flex-col justify-between text-xs ${isToday
                    ? "border-teal-500 bg-teal-50/70 font-bold text-[#0f274a]"
                    : "border-slate-100 bg-[#f8fafc] text-slate-700"}`}>
                    <span>{dayNum}</span>
                    {dayTasks.length > 0 && (<div className="flex gap-1">
                        {dayTasks.slice(0, 3).map((t) => (<span key={t.id} title={t.title} className={`h-1.5 w-1.5 rounded-full ${t.isCompleted
                            ? "bg-slate-400"
                            : t.priority === "URGENT"
                                ? "bg-rose-500"
                                : "bg-teal-600"}`}/>))}
                      </div>)}
                  </div>);
        })}
            </div>
          </section>
        </div>
      </div>

      {/* Add / Edit Reminder Modal */}
      {modalOpen && (<div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0f274a]">
                {editingId ? "Edit Reminder" : "New Deadline Reminder"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400"/>
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. DBMS Lab Record Submission" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. DBMS" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    {REMINDER_CATEGORIES.map((c) => (<option key={c.value} value={c.value}>
                        {c.label}
                      </option>))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Due Date &amp; Time
                  </label>
                  <input type="datetime-local" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description (Optional)
                </label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white font-semibold">
                {editingId ? "Update Reminder" : "Save Reminder"}
              </button>
            </form>
          </div>
        </div>)}
    </AppShell>);
}
