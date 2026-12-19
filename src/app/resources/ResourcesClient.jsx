"use client";
import React, { useEffect, useState } from "react";
import { AlertTriangle, Bookmark, Check, Download, Eye, FileText, Filter, Flag, Pencil, Plus, Search, Trash2, Upload, X, XCircle, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CorrectionModal } from "@/components/CorrectionModal";
import { useAuth } from "@/context/AuthContext";
import { createAcademicResource, deleteAcademicResource, formatRtdbError, incrementResourceDownloads, moderateAcademicResource, submitModerationReport, subscribeResources, subscribeUserResourceBookmarks, toggleResourceBookmark, updateAcademicResource, } from "@/lib/rtdb-service";
import { SAHYADRI_BRANCHES } from "@/lib/validators";
const RESOURCE_TYPES = [
    { value: "CLASS_NOTES", label: "Class Notes" },
    { value: "PREVIOUS_QP", label: "Previous-Year Question Paper" },
    { value: "INTERNAL_QP", label: "Internal Assessment Paper" },
    { value: "LAB_MANUAL", label: "Laboratory Manual" },
    { value: "REFERENCE_DOC", label: "Reference Document" },
    { value: "STUDY_MATERIAL", label: "Study Material" },
];
const BUNDLED_SAMPLE_PDFS = [
    {
        label: "DS Module 1: Trees & Graphs (Sample PDF)",
        url: "/sample-resources/demo-ds-module1-trees-graphs.pdf",
        fileName: "demo-ds-module1-trees-graphs.pdf",
        size: 2012,
    },
    {
        label: "Engineering Physics Lab Manual 213 (Sample PDF)",
        url: "/sample-resources/demo-physics-lab-manual-213.pdf",
        fileName: "demo-physics-lab-manual-213.pdf",
        size: 1723,
    },
    {
        label: "DBMS Internal Assessment Sample QP (Sample PDF)",
        url: "/sample-resources/demo-dbms-internal-qp.pdf",
        fileName: "demo-dbms-internal-qp.pdf",
        size: 1788,
    },
];
export function ResourcesClient({ user }) {
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeRole = authProfile?.role || user.role;
    const activeName = authProfile?.fullName || user.fullName;
    const isStaff = activeRole === "FACULTY" || activeRole === "ADMIN";
    const [resources, setResources] = useState([]);
    const [bookmarkSet, setBookmarkSet] = useState(new Set());
    const [q, setQ] = useState("");
    const [branch, setBranch] = useState("ALL");
    const [semester, setSemester] = useState("ALL");
    const [resourceType, setResourceType] = useState("ALL");
    const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
    const [mineOnly, setMineOnly] = useState(false);
    const [loading, setLoading] = useState(true);
    const [dbErr, setDbErr] = useState(null);
    const [notice, setNotice] = useState(null);
    const [previewItem, setPreviewItem] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [uploadErr, setUploadErr] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [correctionTarget, setCorrectionTarget] = useState(null);
    const [form, setForm] = useState({
        title: "",
        subject: "",
        subjectCode: "",
        branch: authProfile?.studentProfile?.branch || user.studentProfile?.branch || "CS",
        semester: String(authProfile?.studentProfile?.semester || user.studentProfile?.semester || 3),
        resourceType: "CLASS_NOTES",
        description: "",
        fileUrl: BUNDLED_SAMPLE_PDFS[0].url,
        fileName: BUNDLED_SAMPLE_PDFS[0].fileName,
    });
    useEffect(() => {
        if (!uid)
            return;
        setLoading(true);
        const onErr = (err) => {
            setDbErr(formatRtdbError(err, "Unable to load academic resources."));
            setLoading(false);
        };
        const u1 = subscribeResources((list) => {
            setResources(list);
            setLoading(false);
            setDbErr(null);
        }, onErr);
        const u2 = subscribeUserResourceBookmarks(uid, (ids) => setBookmarkSet(ids), onErr);
        return () => {
            u1();
            u2();
        };
    }, [uid]);
    function openCreate() {
        setEditingItem(null);
        setUploadErr(null);
        setForm({
            title: "",
            subject: "",
            subjectCode: "",
            branch: authProfile?.studentProfile?.branch || "CS",
            semester: String(authProfile?.studentProfile?.semester || 3),
            resourceType: "CLASS_NOTES",
            description: "",
            fileUrl: BUNDLED_SAMPLE_PDFS[0].url,
            fileName: BUNDLED_SAMPLE_PDFS[0].fileName,
        });
        setModalOpen(true);
    }
    function openEdit(item) {
        setEditingItem(item);
        setUploadErr(null);
        setForm({
            title: item.title,
            subject: item.subject,
            subjectCode: item.subjectCode || "",
            branch: item.branch,
            semester: String(item.semester),
            resourceType: item.resourceType,
            description: item.description,
            fileUrl: item.fileUrl,
            fileName: item.fileName,
        });
        setModalOpen(true);
    }
    async function handleSaveResource(e) {
        e.preventDefault();
        setUploadErr(null);
        setUploading(true);
        try {
            if (editingItem) {
                await updateAcademicResource(editingItem.id, {
                    title: form.title,
                    subject: form.subject,
                    subjectCode: form.subjectCode || null,
                    branch: form.branch,
                    semester: Number(form.semester),
                    resourceType: form.resourceType,
                    description: form.description,
                    fileUrl: form.fileUrl,
                });
                setNotice("Resource details updated.");
            }
            else {
                const bundled = BUNDLED_SAMPLE_PDFS.find((b) => b.url === form.fileUrl);
                await createAcademicResource({ uid, name: activeName, role: activeRole, isDemo: Boolean(authProfile?.isDemo) }, {
                    title: form.title,
                    subject: form.subject,
                    subjectCode: form.subjectCode || null,
                    branch: form.branch,
                    semester: Number(form.semester),
                    resourceType: form.resourceType,
                    description: form.description,
                    fileUrl: form.fileUrl,
                    fileName: bundled ? bundled.fileName : form.fileName || "resource-link.pdf",
                    mimeType: "application/pdf",
                    fileSize: bundled ? bundled.size : 0,
                });
                setNotice(isStaff
                    ? "Resource published and approved."
                    : "Resource submitted! Pending faculty approval before public visibility.");
            }
            setModalOpen(false);
            setTimeout(() => setNotice(null), 3500);
        }
        catch (err) {
            setUploadErr(formatRtdbError(err, "Failed to save resource."));
        }
        finally {
            setUploading(false);
        }
    }
    async function handleBookmark(id) {
        try {
            await toggleResourceBookmark(uid, id, bookmarkSet.has(id));
        }
        catch (err) {
            setDbErr(formatRtdbError(err));
        }
    }
    async function handleDelete(id) {
        try {
            await deleteAcademicResource(uid, id);
        }
        catch (err) {
            setDbErr(formatRtdbError(err));
        }
    }
    async function handleModerate(id, status) {
        try {
            await moderateAcademicResource({ uid, name: activeName, role: activeRole }, id, status, status === "APPROVED" ? "Reviewed and approved." : "Rejected by reviewer.");
            setNotice(`Resource marked ${status.toLowerCase()}.`);
            setTimeout(() => setNotice(null), 2500);
        }
        catch (err) {
            setDbErr(formatRtdbError(err));
        }
    }
    async function handleFlag(res) {
        try {
            await submitModerationReport({ uid, name: activeName }, {
                targetType: "RESOURCE",
                targetId: res.id,
                targetLabel: res.title,
                reason: "Inappropriate or broken study material",
                details: `Flagged from Academic Resources (${res.subject}).`,
            });
            setNotice("Resource flagged for administrator moderation.");
            setTimeout(() => setNotice(null), 3000);
        }
        catch (err) {
            setDbErr(formatRtdbError(err));
        }
    }
    async function handleDownloadClick(res) {
        await incrementResourceDownloads(res.id).catch(() => { });
    }
    const queryLower = q.trim().toLowerCase();
    const displayed = resources.filter((r) => {
        if (!isStaff && r.uploaderUid !== uid && r.approvalStatus !== "APPROVED")
            return false;
        if (branch !== "ALL" && r.branch !== branch)
            return false;
        if (semester !== "ALL" && r.semester !== Number(semester))
            return false;
        if (resourceType !== "ALL" && r.resourceType !== resourceType)
            return false;
        if (bookmarkedOnly && !bookmarkSet.has(r.id))
            return false;
        if (mineOnly && r.uploaderUid !== uid)
            return false;
        if (queryLower &&
            !`${r.title} ${r.subject} ${r.subjectCode || ""} ${r.description}`
                .toLowerCase()
                .includes(queryLower)) {
            return false;
        }
        return true;
    });
    return (<AppShell user={user} title="Academic Resources" subtitle="Firebase-backed study materials, question papers, and lab manuals with faculty moderation and safe URL/sample-PDF previews.">
      <div className="space-y-5">
        {dbErr && (<div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800">
            {dbErr}
          </div>)}
        {notice && (<div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-xs font-semibold text-teal-900">
            {notice}
          </div>)}

        {/* Filter & Action Toolbar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="flex-1 flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white">
              <Search className="w-4 h-4 text-slate-400"/>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by subject, code (BCS304), or title..." className="w-full bg-transparent text-sm focus:outline-none"/>
            </div>

            <button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-sm font-semibold transition shrink-0">
              <Plus className="w-4 h-4"/>
              Add Study Material
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5"/> Filters:
            </span>
            <select value={branch} onChange={(e) => setBranch(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 bg-white text-slate-700 font-medium">
              <option value="ALL">All Branches</option>
              {SAHYADRI_BRANCHES.map((b) => (<option key={b.code} value={b.code}>
                  {b.code} — {b.name}
                </option>))}
            </select>

            <select value={semester} onChange={(e) => setSemester(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 bg-white text-slate-700 font-medium">
              <option value="ALL">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (<option key={s} value={s}>
                  Semester {s}
                </option>))}
            </select>

            <select value={resourceType} onChange={(e) => setResourceType(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 bg-white text-slate-700 font-medium">
              <option value="ALL">All Types</option>
              {RESOURCE_TYPES.map((t) => (<option key={t.value} value={t.value}>
                  {t.label}
                </option>))}
            </select>

            <button type="button" onClick={() => setBookmarkedOnly(!bookmarkedOnly)} className={`px-3 py-1.5 rounded-xl font-semibold border transition ${bookmarkedOnly
            ? "bg-teal-600 text-white border-teal-600"
            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
              Bookmarked Only
            </button>

            <button type="button" onClick={() => setMineOnly(!mineOnly)} className={`px-3 py-1.5 rounded-xl font-semibold border transition ${mineOnly
            ? "bg-[#0f274a] text-white border-[#0f274a]"
            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
              My Contributions
            </button>
          </div>
        </div>

        {/* Resource Cards */}
        {loading ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200">
            Loading academic resources from Firebase...
          </div>) : displayed.length === 0 ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200">
            No resources matched your filters. Add a study material or adjust filters!
          </div>) : (<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {displayed.map((res) => {
                const isBookmarked = bookmarkSet.has(res.id);
                const isOwner = res.uploaderUid === uid;
                return (<article key={res.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-4 hover:border-teal-200 transition">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 text-[11px] font-bold">
                        <FileText className="w-3.5 h-3.5"/>
                        {RESOURCE_TYPES.find((t) => t.value === res.resourceType)?.label ||
                        res.resourceType}
                      </span>
                      <button type="button" onClick={() => handleBookmark(res.id)} aria-label="Toggle bookmark" aria-pressed={isBookmarked} className={`p-1.5 rounded-lg border transition ${isBookmarked
                        ? "bg-amber-50 border-amber-200 text-amber-600"
                        : "border-slate-200 text-slate-400 hover:text-slate-700"}`}>
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-amber-500" : ""}`}/>
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-[#0f274a] leading-snug">{res.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{res.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {res.branch} • Sem {res.semester}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {res.subject}
                      </span>
                      {res.subjectCode && (<span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800">
                          {res.subjectCode}
                        </span>)}
                      <span className={`px-2 py-0.5 rounded-md border ${res.approvalStatus === "APPROVED"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : res.approvalStatus === "REJECTED"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"}`}>
                        {res.approvalStatus}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>By {res.uploaderName}</span>
                      <span>
                        {res.fileSize > 0 ? `${(res.fileSize / 1024).toFixed(0)} KB • ` : ""}
                        {res.downloads} downloads
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => setPreviewItem(res)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition">
                        <Eye className="w-3.5 h-3.5"/>
                        Preview
                      </button>
                      <a href={res.fileUrl} target="_blank" rel="noopener noreferrer" download={res.fileUrl.startsWith("/sample-resources/") ? res.fileName : undefined} onClick={() => handleDownloadClick(res)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-xs font-semibold transition">
                        <Download className="w-3.5 h-3.5"/>
                        Open / Save
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setCorrectionTarget(res)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-amber-800 hover:bg-amber-50">
                          <AlertTriangle className="w-3 h-3"/> Report Correction
                        </button>
                        <button type="button" onClick={() => handleFlag(res)} title="Flag content" className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-500 hover:bg-slate-100">
                          <Flag className="w-3 h-3"/> Flag
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {isStaff && res.approvalStatus !== "APPROVED" && (<button type="button" onClick={() => handleModerate(res.id, "APPROVED")} title="Approve resource" className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
                            <Check className="w-3.5 h-3.5"/>
                          </button>)}
                        {isStaff && res.approvalStatus !== "REJECTED" && (<button type="button" onClick={() => handleModerate(res.id, "REJECTED")} title="Reject resource" className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100">
                            <XCircle className="w-3.5 h-3.5"/>
                          </button>)}
                        {(isOwner || activeRole === "ADMIN") && (<>
                            <button type="button" onClick={() => openEdit(res)} aria-label="Edit resource" className="p-1.5 rounded-lg text-slate-400 hover:text-[#0f274a] hover:bg-slate-100">
                              <Pencil className="w-3.5 h-3.5"/>
                            </button>
                            <button type="button" onClick={() => handleDelete(res.id)} aria-label="Delete resource" className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                              <Trash2 className="w-3.5 h-3.5"/>
                            </button>
                          </>)}
                      </div>
                    </div>
                  </div>
                </article>);
            })}
          </div>)}
      </div>

      {/* Preview Modal */}
      {previewItem && (<div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0f274a]">{previewItem.title}</h3>
                <p className="text-xs text-slate-500">
                  {previewItem.fileName} • {previewItem.subject}
                </p>
              </div>
              <button type="button" onClick={() => setPreviewItem(null)} aria-label="Close PDF preview" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="flex-1 bg-slate-100 p-2">
              <iframe src={previewItem.fileUrl} title={previewItem.title} className="w-full h-full rounded-xl bg-white"/>
            </div>
          </div>
        </div>)}

      {/* Add / Edit Resource Modal */}
      {modalOpen && (<div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0f274a]">
                {editingItem ? "Edit Study Material" : "Add Study Material"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400"/>
              </button>
            </div>

            {uploadErr && (<div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3">
                {uploadErr}
              </div>)}

            <form onSubmit={handleSaveResource} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Module 2 — Stack & Queue Notes" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Data Structures" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject Code
                  </label>
                  <input value={form.subjectCode} onChange={(e) => setForm({ ...form, subjectCode: e.target.value })} placeholder="BCS304" className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
                  <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full rounded-xl border border-slate-300 px-2.5 py-2 bg-white">
                    {SAHYADRI_BRANCHES.map((b) => (<option key={b.code} value={b.code}>
                        {b.code}
                      </option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                  <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full rounded-xl border border-slate-300 px-2.5 py-2 bg-white">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (<option key={s} value={s}>
                        Sem {s}
                      </option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select value={form.resourceType} onChange={(e) => setForm({ ...form, resourceType: e.target.value })} className="w-full rounded-xl border border-slate-300 px-2.5 py-2 bg-white">
                    {RESOURCE_TYPES.map((t) => (<option key={t.value} value={t.value}>
                        {t.label}
                      </option>))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Topics covered or exam session notes..." className="w-full rounded-xl border border-slate-300 px-3 py-2"/>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Document Source (Bundled Sample PDF or Verified https:// Link)
                </label>
                <select value={BUNDLED_SAMPLE_PDFS.some((b) => b.url === form.fileUrl) ? form.fileUrl : "CUSTOM"} onChange={(e) => {
                const val = e.target.value;
                if (val === "CUSTOM") {
                    setForm({ ...form, fileUrl: "https://", fileName: "external-resource.pdf" });
                }
                else {
                    const found = BUNDLED_SAMPLE_PDFS.find((b) => b.url === val);
                    setForm({
                        ...form,
                        fileUrl: val,
                        fileName: found?.fileName || "sample.pdf",
                    });
                }
            }} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white">
                  {BUNDLED_SAMPLE_PDFS.map((b) => (<option key={b.url} value={b.url}>
                      {b.label}
                    </option>))}
                  <option value="CUSTOM">External Verified Link (https://...)</option>
                </select>
                <input required value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://drive.google.com/... or /sample-resources/..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"/>
                <p className="text-[11px] text-slate-500">
                  Zero-cost MVP policy: metadata is stored in Firebase RTDB without storing Base64 PDFs in the database.
                </p>
              </div>

              <button type="submit" disabled={uploading} className="w-full py-2.5 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white font-semibold inline-flex items-center justify-center gap-2">
                <Upload className="w-4 h-4"/>
                {uploading
                ? "Saving..."
                : editingItem
                    ? "Update Resource"
                    : "Save Study Material"}
              </button>
            </form>
          </div>
        </div>)}

      {correctionTarget && (<CorrectionModal open={Boolean(correctionTarget)} onClose={() => setCorrectionTarget(null)} reporter={{ uid, name: activeName }} targetType="RESOURCE" targetId={correctionTarget.id} targetLabel={correctionTarget.title}/>)}
    </AppShell>);
}
