"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, HandHelping, HeartHandshake, MapPin, MessageSquare, Pencil, Plus, Send, X, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { acceptAssistanceRequest, createAssistanceRequest, formatRtdbError, sendConversationMessage, subscribeAssistanceRequests, subscribeConversationMessages, updateAssistanceWorkflow, updateOwnedAssistanceRequest, } from "@/lib/rtdb-service";
import { COLLECTION_POINTS } from "@/lib/validators";
const PROGRESS_STAGES = [
    { key: "OPEN", label: "Open" },
    { key: "ACCEPTED", label: "Accepted" },
    { key: "IN_PROGRESS", label: "In Progress" },
    { key: "READY_FOR_COLLECTION", label: "Ready" },
    { key: "COMPLETED", label: "Completed" },
];
export function HostelAssistanceClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeRole = authProfile?.role || user.role;
    const activeName = authProfile?.fullName || user.fullName;
    const activeStudent = authProfile?.studentProfile ?? user.studentProfile;
    const [requests, setRequests] = useState([]);
    const [urgencyFilter, setUrgencyFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [q, setQ] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingReq, setEditingReq] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [actionMsg, setActionMsg] = useState(null);
    const [chatText, setChatText] = useState("");
    const [agreedExpenseInput, setAgreedExpenseInput] = useState("");
    const [receiptNoteInput, setReceiptNoteInput] = useState("");
    const [form, setForm] = useState({
        itemName: "",
        category: "Stationery",
        description: "",
        estimatedCost: "",
        quantity: "1",
        neededBy: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        urgency: "HIGH",
        collectionPoint: COLLECTION_POINTS[0],
        additionalNotes: "",
    });
    useEffect(() => {
        const unsub = subscribeAssistanceRequests((list) => setRequests(list), (err) => setErrorMsg(formatRtdbError(err, "Unable to load assistance requests.")));
        return () => unsub();
    }, []);
    const selected = requests.find((r) => r.id === selectedId) || null;
    useEffect(() => {
        if (!selected?.id) {
            setMessages([]);
            return;
        }
        setAgreedExpenseInput(selected.agreedExpense || selected.estimatedCost || "");
        setReceiptNoteInput(selected.receiptNote || "");
        const canReadChat = selected.requesterUid === uid || selected.helperUid === uid || activeRole === "ADMIN";
        if (!canReadChat) {
            setMessages([]);
            return;
        }
        const unsub = subscribeConversationMessages(`chat_ast_${selected.id}`, (list) => setMessages(list), () => setMessages([]));
        return () => unsub();
    }, [
        selected?.id,
        selected?.status,
        selected?.requesterUid,
        selected?.helperUid,
        selected?.agreedExpense,
        selected?.estimatedCost,
        selected?.receiptNote,
        uid,
        activeRole,
    ]);
    const isHostelOrAdmin = activeRole === "ADMIN" ||
        (activeRole === "STUDENT" && activeStudent?.studentType === "HOSTEL");
    const isDayScholarOrAdmin = activeRole === "ADMIN" ||
        (activeRole === "STUDENT" && activeStudent?.studentType === "DAY_SCHOLAR");
    function openCreate() {
        setEditingReq(null);
        setErrorMsg(null);
        setForm({
            itemName: "",
            category: "Stationery",
            description: "",
            estimatedCost: "",
            quantity: "1",
            neededBy: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
            urgency: "HIGH",
            collectionPoint: COLLECTION_POINTS[0],
            additionalNotes: "",
        });
        setModalOpen(true);
    }
    function openEdit(req) {
        setEditingReq(req);
        setErrorMsg(null);
        setForm({
            itemName: req.itemName,
            category: req.category,
            description: req.description,
            estimatedCost: req.estimatedCost || "",
            quantity: String(req.quantity),
            neededBy: new Date(req.neededBy).toISOString().slice(0, 16),
            urgency: req.urgency,
            collectionPoint: req.collectionPoint,
            additionalNotes: req.additionalNotes || "",
        });
        setModalOpen(true);
    }
    async function handleSaveRequest(e) {
        e.preventDefault();
        setErrorMsg(null);
        try {
            if (editingReq) {
                await updateOwnedAssistanceRequest(editingReq.id, {
                    itemName: form.itemName,
                    description: form.description,
                    estimatedCost: form.estimatedCost || null,
                    quantity: Number(form.quantity),
                    urgency: form.urgency,
                    collectionPoint: form.collectionPoint,
                    additionalNotes: form.additionalNotes || null,
                });
            }
            else {
                const created = await createAssistanceRequest({
                    uid,
                    name: activeName,
                    branch: activeStudent?.branch,
                    semester: activeStudent?.semester,
                    hostelBlock: activeStudent?.hostelBlock,
                    isDemo: Boolean(authProfile?.isDemo),
                }, {
                    ...form,
                    quantity: Number(form.quantity),
                });
                setSelectedId(created.id);
            }
            setModalOpen(false);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err, "Unable to save request."));
        }
    }
    async function handleAccept(req) {
        setActionMsg(null);
        try {
            await acceptAssistanceRequest({
                uid,
                name: activeName,
                branch: activeStudent?.branch,
                semester: activeStudent?.semester,
            }, req);
            setActionMsg("Request accepted atomically! Coordinate pickup via private chat.");
        }
        catch (err) {
            setActionMsg(formatRtdbError(err));
        }
    }
    async function handleUpdateStage(req, status, extra) {
        setActionMsg(null);
        try {
            await updateAssistanceWorkflow({ uid, name: activeName }, req, {
                status,
                progressNote: extra?.progressNote,
                issueReason: extra?.issueReason,
                agreedExpense: agreedExpenseInput || undefined,
                receiptNote: receiptNoteInput || undefined,
            });
            setActionMsg(`Status updated to ${status.replace(/_/g, " ")}.`);
        }
        catch (err) {
            setActionMsg(formatRtdbError(err));
        }
    }
    async function handleSaveExpenseNote() {
        if (!selected)
            return;
        await handleUpdateStage(selected, selected.status, {
            progressNote: "Updated agreed expense / receipt reference.",
        });
    }
    async function handleSendMessage(e) {
        e.preventDefault();
        if (!selected || !chatText.trim())
            return;
        try {
            await sendConversationMessage(`chat_ast_${selected.id}`, { uid, name: activeName, isDemo: Boolean(authProfile?.isDemo) }, chatText);
            setChatText("");
        }
        catch (err) {
            setActionMsg(formatRtdbError(err, "Only requester/helper participants can message."));
        }
    }
    const qLower = q.trim().toLowerCase();
    const displayed = requests.filter((r) => {
        if (urgencyFilter !== "ALL" && r.urgency !== urgencyFilter)
            return false;
        if (categoryFilter !== "ALL" && r.category !== categoryFilter)
            return false;
        if (qLower &&
            !`${r.itemName} ${r.description} ${r.collectionPoint}`.toLowerCase().includes(qLower)) {
            return false;
        }
        return true;
    });
    return (<AppShell user={user} title="Hostel–Day Scholar Peer Assistance" subtitle="Zero-commission voluntary student help with atomic acceptance transactions, agreed expense notes, and private chat.">
      <div className="space-y-5">
        <div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 text-xs text-teal-900 flex items-start gap-2.5">
          <HeartHandshake className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
          <div>
            <strong>Voluntary Student Cooperation (SDG 10):</strong> Assistance on Campusmate is 100% voluntary, non-commercial, and charges zero commission (no online payments processed). Only lawful academic &amp; everyday essentials may be requested with handoffs in public campus zones.
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search requested items or pickup point..." className="rounded-xl border border-slate-300 px-3 py-2 w-56"/>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Categories</option>
              {["Stationery", "Academic Books", "Electronics & Lab Gear", "Everyday Essentials"].map((c) => (<option key={c} value={c}>
                    {c}
                  </option>))}
            </select>
            <select value={urgencyFilter} onChange={(e) => setUrgencyFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Urgencies</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {isHostelOrAdmin ? (<button type="button" onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-sm font-semibold transition">
              <Plus className="w-4 h-4"/>
              Request Essential Item
            </button>) : (<span className="text-xs font-medium text-teal-800 bg-teal-50 px-3 py-2 rounded-xl border border-teal-200">
              Day Scholar Mode: Click any OPEN request to volunteer
            </span>)}
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-3">
            {displayed.length === 0 ? (<div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 border border-slate-200">
                No hostel assistance requests found.
              </div>) : (displayed.map((req) => (<button key={req.id} type="button" onClick={() => {
                setSelectedId(req.id);
                setActionMsg(null);
            }} className={`w-full text-left bg-white rounded-2xl p-5 border transition shadow-xs ${selected?.id === req.id
                ? "border-teal-500 ring-2 ring-teal-500/20"
                : "border-slate-200 hover:border-teal-300"}`}>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800">
                      {req.status.replace(/_/g, " ")}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800">
                      {req.urgency}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0f274a] mt-2">
                    {req.itemName} (×{req.quantity})
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{req.description}</p>
                  <div className="text-[11px] text-slate-500 mt-3 flex flex-wrap justify-between gap-2">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-teal-600"/>
                      {req.collectionPoint}
                    </span>
                    <span>
                      Requested by {req.requesterName}
                      {req.helperName ? ` • Helper: ${req.helperName}` : ""}
                    </span>
                  </div>
                </button>)))}
          </div>

          <div className="lg:col-span-6">
            {selected ? (<div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 sticky top-24">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {selected.category} • {selected.urgency}
                    </span>
                    <h2 className="text-lg font-bold text-[#0f274a]">
                      {selected.itemName} (Qty: {selected.quantity})
                    </h2>
                  </div>
                  {selected.status === "OPEN" && selected.requesterUid === uid && (<button type="button" onClick={() => openEdit(selected)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Pencil className="w-3 h-3"/> Edit
                    </button>)}
                </div>

                {actionMsg && (<div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-2 text-xs text-teal-900">
                    {actionMsg}
                  </div>)}

                {/* Progress Bar */}
                <div className="grid grid-cols-5 gap-1.5">
                  {PROGRESS_STAGES.map((st, idx) => {
                const currentIdx = PROGRESS_STAGES.findIndex((s) => s.key === selected.status);
                const done = currentIdx >= idx;
                return (<div key={st.key} className="text-center">
                        <div className={`h-2 rounded-full ${selected.status === "CANCELLED" || selected.status === "ISSUE_REPORTED"
                        ? "bg-rose-200"
                        : done
                            ? "bg-teal-600"
                            : "bg-slate-200"}`}/>
                        <div className="text-[10px] font-semibold text-slate-600 mt-1">
                          {st.label}
                        </div>
                      </div>);
            })}
                </div>

                <p className="text-sm text-slate-700">{selected.description}</p>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                  <div>
                    <strong>Requester:</strong> {selected.requesterName}
                    {selected.requesterHostelBlock ? ` (${selected.requesterHostelBlock})` : ""}
                  </div>
                  <div>
                    <strong>Public Campus Collection Point:</strong> {selected.collectionPoint}
                  </div>
                  <div>
                    <strong>Needed By:</strong>{" "}
                    {new Date(selected.neededBy).toLocaleString("en-IN")}
                  </div>
                  {selected.estimatedCost && (<div>
                      <strong>Estimated Item Cost:</strong> {selected.estimatedCost}
                    </div>)}
                  {selected.helperName && (<div className="text-teal-800 font-semibold">
                      Assisting Day Scholar: {selected.helperName}
                    </div>)}
                  {selected.progressNote && (<div className="text-slate-600 pt-1">Note: {selected.progressNote}</div>)}
                </div>

                {/* Agreed Expenses & Receipt Info (No Real Payment Processing) */}
                {(selected.requesterUid === uid || selected.helperUid === uid) &&
                selected.status !== "OPEN" && (<div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
                      <div className="font-bold text-[#0f274a]">
                        Agreed Expense &amp; Receipt Reference (Offline Reimbursement Only)
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input value={agreedExpenseInput} onChange={(e) => setAgreedExpenseInput(e.target.value)} placeholder="Agreed item cost (e.g. ₹120)" className="rounded-xl border border-slate-300 px-2.5 py-1.5 bg-white"/>
                        <input value={receiptNoteInput} onChange={(e) => setReceiptNoteInput(e.target.value)} placeholder="Receipt # / store note" className="rounded-xl border border-slate-300 px-2.5 py-1.5 bg-white"/>
                      </div>
                      <button type="button" onClick={handleSaveExpenseNote} className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold">
                        Save Expense &amp; Receipt Info
                      </button>
                    </div>)}

                {/* Workflow Buttons */}
                <div className="flex flex-wrap gap-2">
                  {selected.status === "OPEN" &&
                isDayScholarOrAdmin &&
                selected.requesterUid !== uid && (<button type="button" onClick={() => handleAccept(selected)} className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold">
                        Accept &amp; Help Voluntarily
                      </button>)}

                  {selected.helperUid === uid && selected.status === "ACCEPTED" && (<button type="button" onClick={() => handleUpdateStage(selected, "IN_PROGRESS", {
                    progressNote: "Obtaining requested item on the way to campus.",
                })} className="px-4 py-2 rounded-xl bg-[#0f274a] text-white text-xs font-bold">
                      Mark In Progress
                    </button>)}

                  {selected.helperUid === uid &&
                (selected.status === "ACCEPTED" || selected.status === "IN_PROGRESS") && (<button type="button" onClick={() => handleUpdateStage(selected, "READY_FOR_COLLECTION", {
                    progressNote: `Ready for pickup at ${selected.collectionPoint}.`,
                })} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">
                        Mark Ready for Collection
                      </button>)}

                  {(selected.requesterUid === uid || selected.helperUid === uid) &&
                selected.status === "READY_FOR_COLLECTION" && (<button type="button" onClick={() => handleUpdateStage(selected, "COMPLETED", {
                    progressNote: "Handover confirmed at public campus point.",
                })} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5"/> Confirm Handover &amp; Complete
                      </button>)}

                  {selected.requesterUid === uid &&
                (selected.status === "OPEN" || selected.status === "ACCEPTED") && (<button type="button" onClick={() => handleUpdateStage(selected, "CANCELLED", {
                    progressNote: "Cancelled by requester.",
                })} className="px-3 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold">
                        Cancel Request
                      </button>)}

                  {(selected.requesterUid === uid || selected.helperUid === uid) &&
                selected.status !== "COMPLETED" &&
                selected.status !== "CANCELLED" && (<button type="button" onClick={() => handleUpdateStage(selected, "ISSUE_REPORTED", {
                    issueReason: "Coordination or collection issue reported.",
                })} className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5"/> Report Issue
                      </button>)}
                </div>

                {/* Private Participant Chat */}
                {(selected.requesterUid === uid ||
                selected.helperUid === uid ||
                activeRole === "ADMIN") && (<div className="space-y-2 pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5"/> Private Handoff Chat ({messages.length})
                    </h4>
                    <div className="max-h-40 overflow-y-auto space-y-1.5">
                      {messages.map((m) => (<div key={m.id} className="p-2.5 rounded-xl bg-slate-50 text-xs">
                          <span className="font-bold text-[#0f274a]">{m.senderName}: </span>
                          <span>{m.body}</span>
                        </div>))}
                    </div>
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Coordinate collection time & public spot..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"/>
                      <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#0f274a] text-white text-xs">
                        <Send className="w-3.5 h-3.5"/>
                      </button>
                    </form>
                  </div>)}
              </div>) : (<div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-sm text-slate-500">
                <HandHelping className="w-8 h-8 text-slate-300 mx-auto mb-2"/>
                Select a request to view status stages, collection point, agreed expenses, or coordinate in chat.
              </div>)}
          </div>
        </div>
      </div>

      {/* Create / Edit Request Modal */}
      {modalOpen && (<div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0f274a]">
                {editingReq ? "Edit Request" : "Request Essential Item"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400"/>
              </button>
            </div>
            {errorMsg && (<div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3">
                {errorMsg}
              </div>)}
            <form onSubmit={handleSaveRequest} className="space-y-3 text-sm">
              <input required minLength={2} value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} placeholder="Item Name (e.g. 200-Page Practical Record Book)" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white text-xs">
                  <option value="Stationery">Stationery</option>
                  <option value="Academic Books">Academic Books</option>
                  <option value="Electronics & Lab Gear">Electronics &amp; Lab Gear</option>
                  <option value="Everyday Essentials">Everyday Essentials</option>
                </select>
                <input type="number" min={1} max={25} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="Quantity" className="rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
              </div>
              <textarea required minLength={5} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Item specification and purpose..." className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              <div className="grid grid-cols-2 gap-3">
                <input value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })} placeholder="Approx. cost (e.g. ₹120)" className="rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
                <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white text-xs">
                  <option value="LOW">Low Urgency</option>
                  <option value="MEDIUM">Medium Urgency</option>
                  <option value="HIGH">High Urgency</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.collectionPoint} onChange={(e) => setForm({ ...form, collectionPoint: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white text-xs">
                  {COLLECTION_POINTS.map((cp) => (<option key={cp} value={cp}>
                      {cp}
                    </option>))}
                </select>
                <input type="datetime-local" value={form.neededBy} onChange={(e) => setForm({ ...form, neededBy: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0f274a] text-white font-semibold">
                {editingReq ? "Update Request" : "Submit Request"}
              </button>
            </form>
          </div>
        </div>)}
    </AppShell>);
}
