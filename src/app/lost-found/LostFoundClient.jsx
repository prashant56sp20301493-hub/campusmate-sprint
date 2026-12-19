"use client";
import React, { useEffect, useState } from "react";
import { CheckCircle2, Flag, MapPin, MessageSquare, PackageSearch, Plus, Search, Send, ShieldAlert, Sparkles, Trash2, X, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { confirmLostFoundRecovery, createLostFoundItem, deleteLostFoundItem, formatRtdbError, sendConversationMessage, submitLostFoundClaim, submitModerationReport, subscribeConversationMessages, subscribeItemClaims, subscribeLostFoundItems, } from "@/lib/rtdb-service";
const CATEGORIES = [
    { value: "COLLEGE_ID_CARDS", label: "College ID Cards" },
    { value: "WALLETS", label: "Wallets" },
    { value: "KEYS", label: "Keys" },
    { value: "BOOKS", label: "Books" },
    { value: "ELECTRONIC_DEVICES", label: "Electronic Devices" },
    { value: "CHARGERS", label: "Chargers" },
    { value: "BAGS", label: "Bags" },
    { value: "STATIONERY", label: "Stationery" },
    { value: "OTHER", label: "Other Items" },
];
export function LostFoundClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeRole = authProfile?.role || user.role;
    const activeName = authProfile?.fullName || user.fullName;
    const [items, setItems] = useState([]);
    const [tab, setTab] = useState("LOST");
    const [category, setCategory] = useState("ALL");
    const [q, setQ] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [claims, setClaims] = useState([]);
    const [messages, setMessages] = useState([]);
    const [chatReloadKey, setChatReloadKey] = useState(0);
    const [createOpen, setCreateOpen] = useState(false);
    const [postForm, setPostForm] = useState({
        type: "LOST",
        title: "",
        category: "COLLEGE_ID_CARDS",
        description: "",
        locationName: "",
        incidentDate: new Date().toISOString().slice(0, 10),
        preferredContact: "Campusmate In-App Chat",
        photoUrl: "",
    });
    const [postError, setPostError] = useState(null);
    const [actionMsg, setActionMsg] = useState(null);
    const [claimMsg, setClaimMsg] = useState("");
    const [proofDetail, setProofDetail] = useState("");
    const [chatText, setChatText] = useState("");
    useEffect(() => {
        const unsub = subscribeLostFoundItems((list) => setItems(list), (err) => setPostError(formatRtdbError(err, "Unable to load Lost & Found items.")));
        return () => unsub();
    }, []);
    const selected = items.find((i) => i.id === selectedId) || null;
    useEffect(() => {
        if (!selected?.id) {
            setClaims([]);
            setMessages([]);
            return;
        }
        const canReadClaims = selected.reporterUid === uid || activeRole === "ADMIN";
        const u1 = canReadClaims
            ? subscribeItemClaims(selected.id, (list) => setClaims(list), () => setClaims([]))
            : () => { };
        const u2 = subscribeConversationMessages(`chat_lf_${selected.id}`, (list) => setMessages(list), () => setMessages([]));
        return () => {
            u1();
            u2();
        };
    }, [selected?.id, selected?.status, selected?.reporterUid, uid, activeRole, chatReloadKey]);
    async function handleCreatePost(e) {
        e.preventDefault();
        setPostError(null);
        try {
            const created = await createLostFoundItem({
                uid,
                name: activeName,
                role: activeRole,
                hideContactDetails: authProfile?.hideContactDetails ?? true,
                isDemo: Boolean(authProfile?.isDemo),
            }, {
                ...postForm,
                photoUrl: postForm.photoUrl.trim() || null,
            });
            setCreateOpen(false);
            setPostForm({
                type: "LOST",
                title: "",
                category: "COLLEGE_ID_CARDS",
                description: "",
                locationName: "",
                incidentDate: new Date().toISOString().slice(0, 10),
                preferredContact: "Campusmate In-App Chat",
                photoUrl: "",
            });
            setTab(created.type);
            setSelectedId(created.id);
        }
        catch (err) {
            setPostError(formatRtdbError(err, "Failed to post item."));
        }
    }
    async function handleClaim(e) {
        e.preventDefault();
        if (!selected)
            return;
        setActionMsg(null);
        try {
            await submitLostFoundClaim({ uid, name: activeName, isDemo: Boolean(authProfile?.isDemo) }, selected, { message: claimMsg, proofDetail });
            setClaimMsg("");
            setProofDetail("");
            setChatReloadKey((k) => k + 1);
            setActionMsg("Claim submitted privately to the item reporter.");
        }
        catch (err) {
            setActionMsg(formatRtdbError(err, "Unable to submit claim."));
        }
    }
    async function handleMessage(e) {
        e.preventDefault();
        if (!selected || !chatText.trim())
            return;
        try {
            await sendConversationMessage(`chat_lf_${selected.id}`, { uid, name: activeName, isDemo: Boolean(authProfile?.isDemo) }, chatText);
            setChatText("");
            setChatReloadKey((k) => k + 1);
        }
        catch (err) {
            setActionMsg(formatRtdbError(err, "Only the reporter or active claimants can message."));
        }
    }
    async function handleConfirmRecovery() {
        if (!selected)
            return;
        try {
            await confirmLostFoundRecovery(selected.id, "Handover confirmed and verified.");
            setActionMsg("Item marked RECOVERED.");
        }
        catch (err) {
            setActionMsg(formatRtdbError(err));
        }
    }
    async function handleReport() {
        if (!selected)
            return;
        try {
            await submitModerationReport({ uid, name: activeName }, {
                targetType: "LOST_FOUND",
                targetId: selected.id,
                targetLabel: selected.title,
                reason: "Reported via Lost & Found board",
                details: "Requires administrator review.",
            });
            setActionMsg("Report submitted to Admin Console.");
        }
        catch (err) {
            setActionMsg(formatRtdbError(err));
        }
    }
    async function handleDeleteItem() {
        if (!selected)
            return;
        try {
            await deleteLostFoundItem(selected.id);
            setSelectedId(null);
        }
        catch (err) {
            setActionMsg(formatRtdbError(err));
        }
    }
    const qLower = q.trim().toLowerCase();
    const visibleItems = items.filter((item) => {
        if (tab === "RESOLVED") {
            if (item.status !== "RECOVERED")
                return false;
        }
        else {
            if (item.type !== tab || item.status === "RECOVERED")
                return false;
        }
        if (category !== "ALL" && item.category !== category)
            return false;
        if (qLower &&
            !`${item.title} ${item.description} ${item.locationName}`.toLowerCase().includes(qLower)) {
            return false;
        }
        return true;
    });
    function computePossibleMatches(target) {
        const opposite = target.type === "LOST" ? "FOUND" : "LOST";
        const words = target.title
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length > 3);
        return items
            .filter((other) => other.id !== target.id &&
            other.type === opposite &&
            other.status !== "RECOVERED" &&
            (other.category === target.category ||
                words.some((w) => other.title.toLowerCase().includes(w) ||
                    other.description.toLowerCase().includes(w))))
            .slice(0, 3);
    }
    return (<AppShell user={user} title="Lost & Found Recovery Center" subtitle="Atomic claim workflows, private claimant-reporter messaging, keyword match suggestions, and phone masking.">
      <div className="space-y-5">
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="flex flex-wrap gap-2">
              {[
            { key: "LOST", label: "Lost Items" },
            { key: "FOUND", label: "Found Items" },
            { key: "RESOLVED", label: "Resolved History" },
        ].map((t) => (<button key={t.key} type="button" onClick={() => setTab(t.key)} className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${tab === t.key
                ? "bg-[#0f274a] text-white border-[#0f274a]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                  {t.label}
                </button>))}
            </div>

            <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition">
              <Plus className="w-4 h-4"/>
              Post Lost / Found Item
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white">
              <Search className="w-4 h-4 text-slate-400"/>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search item title, location, or description..." className="w-full bg-transparent text-sm focus:outline-none"/>
            </div>

            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white">
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((c) => (<option key={c.value} value={c.value}>
                  {c.label}
                </option>))}
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* List */}
          <div className="lg:col-span-7 space-y-3">
            {visibleItems.length === 0 ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200">
                No items in this view yet.
              </div>) : (visibleItems.map((item) => {
            const matches = computePossibleMatches(item);
            return (<button key={item.id} type="button" onClick={() => {
                    setSelectedId(item.id);
                    setActionMsg(null);
                }} className={`w-full text-left bg-white rounded-2xl p-5 border transition shadow-xs ${selected?.id === item.id
                    ? "border-teal-500 ring-2 ring-teal-500/20"
                    : "border-slate-200 hover:border-teal-300"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className={`px-2 py-0.5 rounded-full ${item.type === "LOST"
                    ? "bg-rose-50 text-rose-700"
                    : "bg-teal-50 text-teal-700"}`}>
                            {item.type}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            {CATEGORIES.find((c) => c.value === item.category)?.label || item.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800">
                            {item.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0f274a]">{item.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                        <div className="text-[11px] text-slate-500 flex flex-wrap gap-3 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-teal-600"/>
                            {item.locationName}
                          </span>
                          <span>By {item.reporterName}</span>
                        </div>
                        {matches.length > 0 && item.status !== "RECOVERED" && (<div className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 pt-1">
                            <Sparkles className="w-3 h-3"/>
                            {matches.length} possible match suggestion(s)
                          </div>)}
                      </div>
                      {item.photoUrl && (<img src={item.photoUrl} alt={item.title} className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"/>)}
                    </div>
                  </button>);
        }))}
          </div>

          {/* Detail, Claims & Private Chat */}
          <div className="lg:col-span-5">
            {selected ? (<div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5 sticky top-24">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {selected.type} • {selected.status.replace(/_/g, " ")}
                    </span>
                    <h2 className="text-lg font-bold text-[#0f274a] mt-0.5">{selected.title}</h2>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={handleReport} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50">
                      <Flag className="w-3.5 h-3.5"/> Report
                    </button>
                    {(selected.reporterUid === uid || activeRole === "ADMIN") && (<button type="button" onClick={handleDeleteItem} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50" title="Delete post">
                        <Trash2 className="w-4 h-4"/>
                      </button>)}
                  </div>
                </div>

                {actionMsg && (<div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-2 text-xs text-teal-900">
                    {actionMsg}
                  </div>)}

                {selected.photoUrl && (<img src={selected.photoUrl} alt={selected.title} className="w-full max-h-56 object-cover rounded-2xl border border-slate-200"/>)}

                <p className="text-sm text-slate-700">{selected.description}</p>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                  <div>
                    <strong>Location:</strong> {selected.locationName}
                  </div>
                  <div>
                    <strong>Incident Date:</strong>{" "}
                    {new Date(selected.incidentDate).toLocaleDateString("en-IN")}
                  </div>
                  <div>
                    <strong>Contact Preference:</strong> {selected.preferredContact}
                  </div>
                  {selected.resolvedNote && (<div className="text-teal-800 font-semibold pt-1">
                      Resolution: {selected.resolvedNote}
                    </div>)}
                </div>

                {(selected.reporterUid === uid || activeRole === "ADMIN") &&
                selected.status !== "RECOVERED" && (<button type="button" onClick={handleConfirmRecovery} className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4"/>
                      Confirm Handover &amp; Mark Recovered
                    </button>)}

                {/* Claims (Private to Reporter, Claimants, and Admin) */}
                {selected.status !== "RECOVERED" && selected.reporterUid !== uid && (<form onSubmit={handleClaim} className="space-y-2 pt-2 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Submit Ownership / Return Claim
                    </h3>
                    <input required minLength={4} value={claimMsg} onChange={(e) => setClaimMsg(e.target.value)} placeholder="Explain how you lost/found this item..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
                    <input required minLength={4} value={proofDetail} onChange={(e) => setProofDetail(e.target.value)} placeholder="Identifying mark / proof detail..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
                    <button type="submit" className="w-full py-2 rounded-xl bg-[#0f274a] text-white text-xs font-semibold">
                      Submit Verification Claim
                    </button>
                  </form>)}

                {claims.length > 0 && (<div className="space-y-2 pt-2 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Private Claims ({claims.length})
                    </h4>
                    {claims.map((c) => (<div key={c.id} className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs">
                        <div className="font-bold text-[#0f274a]">
                          {c.claimantName} • {c.status}
                        </div>
                        <p className="text-slate-700 mt-0.5">{c.message}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Proof: {c.proofDetail}</p>
                      </div>))}
                  </div>)}

                {/* Private Messages */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5"/> Private Coordination Messages (
                    {messages.length})
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {messages.length === 0 ? (<p className="text-[11px] text-slate-400">
                        Only the reporter and claimants can access private messages here.
                      </p>) : (messages.map((m) => (<div key={m.id} className="p-2.5 rounded-xl bg-slate-50 text-xs">
                          <span className="font-bold text-[#0f274a]">{m.senderName}: </span>
                          <span className="text-slate-700">{m.body}</span>
                        </div>)))}
                  </div>
                  <form onSubmit={handleMessage} className="flex gap-2">
                    <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Send message to reporter/claimant..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"/>
                    <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#0f274a] text-white text-xs">
                      <Send className="w-3.5 h-3.5"/>
                    </button>
                  </form>
                </div>
              </div>) : (<div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-sm text-slate-500">
                <PackageSearch className="w-8 h-8 text-slate-300 mx-auto mb-2"/>
                Select a Lost or Found report to view details, match suggestions, claims, or message privately.
              </div>)}
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {createOpen && (<div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0f274a]">Post Lost / Found Item</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="w-5 h-5 text-slate-400"/>
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-teal-600 shrink-0"/>
              <span>
                Privacy Guard automatically masks 10-digit phone numbers when enabled in Profile &amp; Settings.
              </span>
            </div>
            {postError && (<div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3">
                {postError}
              </div>)}
            <form onSubmit={handleCreatePost} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                {["LOST", "FOUND"].map((t) => (<button key={t} type="button" onClick={() => setPostForm({ ...postForm, type: t })} className={`py-2 rounded-xl text-xs font-bold border ${postForm.type === t
                    ? "bg-[#0f274a] text-white border-[#0f274a]"
                    : "bg-white text-slate-700 border-slate-300"}`}>
                    I {t === "LOST" ? "Lost" : "Found"} an Item
                  </button>))}
              </div>
              <input required minLength={3} value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} placeholder="Item Name (e.g. Blue ID Card Holder)" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              <div className="grid grid-cols-2 gap-3">
                <select value={postForm.category} onChange={(e) => setPostForm({ ...postForm, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 bg-white text-xs">
                  {CATEGORIES.map((c) => (<option key={c.value} value={c.value}>
                      {c.label}
                    </option>))}
                </select>
                <input type="date" value={postForm.incidentDate} onChange={(e) => setPostForm({ ...postForm, incidentDate: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
              </div>
              <input required value={postForm.locationName} onChange={(e) => setPostForm({ ...postForm, locationName: e.target.value })} placeholder="Location (e.g. Room 213 / Food Court)" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              <textarea required minLength={8} rows={3} value={postForm.description} onChange={(e) => setPostForm({ ...postForm, description: e.target.value })} placeholder="Distinctive color, brand, or non-sensitive identifying details..." className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              <input value={postForm.preferredContact} onChange={(e) => setPostForm({ ...postForm, preferredContact: e.target.value })} placeholder="Preferred contact (In-App Chat recommended)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
              <input value={postForm.photoUrl} onChange={(e) => setPostForm({ ...postForm, photoUrl: e.target.value })} placeholder="Optional image URL (https://... — no Base64)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"/>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold">
                Publish Post
              </button>
            </form>
          </div>
        </div>)}
    </AppShell>);
}
