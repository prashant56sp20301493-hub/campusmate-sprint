"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Check, Clock, Info, MapPin, Radio, Search, Users, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CorrectionModal } from "@/components/CorrectionModal";
import { useAuth } from "@/context/AuthContext";
import { formatRtdbError, subscribeFacultyDirectory, updateFacultyAvailability, } from "@/lib/rtdb-service";
const STATUS_META = {
    AVAILABLE_IN_CABIN: {
        label: "Available",
        ring: "ring-emerald-500",
        dot: "bg-emerald-500",
        badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    AVAILABLE_FOR_CONSULTATION: {
        label: "Available for Consultation",
        ring: "ring-blue-500",
        dot: "bg-blue-500",
        badge: "bg-blue-50 text-blue-800 border-blue-200",
    },
    IN_CLASS: {
        label: "In Class",
        ring: "ring-amber-500",
        dot: "bg-amber-500",
        badge: "bg-amber-50 text-amber-800 border-amber-200",
    },
    IN_LABORATORY: {
        label: "In Laboratory",
        ring: "ring-teal-500",
        dot: "bg-teal-500",
        badge: "bg-teal-50 text-teal-800 border-teal-200",
    },
    BUSY_IN_MEETING: {
        label: "In Meeting",
        ring: "ring-rose-500",
        dot: "bg-rose-500",
        badge: "bg-rose-50 text-rose-800 border-rose-200",
    },
    BUSY: {
        label: "Busy",
        ring: "ring-orange-500",
        dot: "bg-orange-500",
        badge: "bg-orange-50 text-orange-800 border-orange-200",
    },
    ON_LEAVE: {
        label: "On Leave",
        ring: "ring-slate-500",
        dot: "bg-slate-500",
        badge: "bg-slate-100 text-slate-800 border-slate-300",
    },
    AWAY_FROM_CABIN: {
        label: "Not Available",
        ring: "ring-purple-500",
        dot: "bg-purple-500",
        badge: "bg-purple-50 text-purple-800 border-purple-200",
    },
    UNKNOWN: {
        label: "Status not updated",
        ring: "ring-slate-300",
        dot: "bg-slate-400",
        badge: "bg-slate-100 text-slate-700 border-slate-200",
    },
};
const INCOMPLETE_DEPTS = new Set(["ME", "CE", "AIML"]);
export function FacultyClient({ user }) {
    const searchParams = useSearchParams();
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const activeRole = authProfile?.role || user.role;
    const activeName = authProfile?.fullName || user.fullName;
    const [faculties, setFaculties] = useState([]);
    const [q, setQ] = useState(searchParams.get("q") || "");
    const [dept, setDept] = useState("ALL");
    const [staffGroup, setStaffGroup] = useState("TEACHING");
    const [designation, setDesignation] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [firstYearOnly, setFirstYearOnly] = useState(false);
    const [hideDemo, setHideDemo] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);
    const [correctionTarget, setCorrectionTarget] = useState(null);
    useEffect(() => {
        const unsub = subscribeFacultyDirectory((list) => {
            setFaculties(list);
            setErrorMsg(null);
        }, (err) => setErrorMsg(formatRtdbError(err, "Failed to load faculty directory.")));
        return () => unsub();
    }, []);
    const hasRealFaculty = faculties.some((f) => !f.isDemo);
    const effectiveHideDemo = hasRealFaculty ? hideDemo : false;
    const myEditableFaculty = faculties.find((f) => f.linkedUid === uid || (activeRole === "ADMIN" && f.isDemo && !hasRealFaculty));
    const [availForm, setAvailForm] = useState({
        status: "AVAILABLE_IN_CABIN",
        customNote: "",
        currentLocation: "",
        consultationHours: "",
        isVisible: true,
        expiresInMinutes: "180",
    });
    const [availSaved, setAvailSaved] = useState(false);
    useEffect(() => {
        if (myEditableFaculty?.availability) {
            setAvailForm((prev) => ({
                ...prev,
                status: myEditableFaculty.availability.status,
                customNote: myEditableFaculty.availability.customNote || "",
                currentLocation: myEditableFaculty.availability.currentLocation || "",
                consultationHours: myEditableFaculty.availability.consultationHours ||
                    myEditableFaculty.consultationHours ||
                    "",
                isVisible: myEditableFaculty.availability.isVisible,
            }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [myEditableFaculty?.id]);
    async function handleUpdateAvailability(e) {
        e.preventDefault();
        if (!myEditableFaculty)
            return;
        setErrorMsg(null);
        try {
            await updateFacultyAvailability(uid, myEditableFaculty.id, {
                status: availForm.status,
                customNote: availForm.customNote,
                currentLocation: availForm.currentLocation,
                consultationHours: availForm.consultationHours,
                isVisible: availForm.isVisible,
                expiresInMinutes: Number(availForm.expiresInMinutes),
            });
            setAvailSaved(true);
            setTimeout(() => setAvailSaved(false), 2500);
        }
        catch (err) {
            setErrorMsg(formatRtdbError(err, "Failed to update availability."));
        }
    }
    const baseList = faculties.filter((f) => (effectiveHideDemo ? !f.isDemo : true));
    const classifyStaffGroup = (f) => {
        if (f.staffType === "SUPPORTING")
            return "SUPPORTING";
        if (f.staffType === "LEADERSHIP")
            return "LEADERSHIP";
        if (f.staffType === "TEACHING")
            return "TEACHING";
        if (f.roleCategory === "SUPPORTING")
            return "SUPPORTING";
        if (f.roleCategory === "LEADERSHIP")
            return "LEADERSHIP";
        return "TEACHING";
    };
    const teachingCount = baseList.filter((f) => classifyStaffGroup(f) === "TEACHING").length;
    const supportingCount = baseList.filter((f) => classifyStaffGroup(f) === "SUPPORTING").length;
    const leadershipCount = baseList.filter((f) => classifyStaffGroup(f) === "LEADERSHIP").length;
    const departments = Array.from(new Map(baseList.map((f) => [f.departmentCode, f.departmentName])).entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const qLower = q.trim().toLowerCase();
    const displayed = baseList.filter((f) => {
        const fStaff = classifyStaffGroup(f);
        if (staffGroup !== "ALL" && fStaff !== staffGroup)
            return false;
        if (dept !== "ALL" && f.departmentCode !== dept)
            return false;
        if (designation !== "ALL" && f.roleCategory !== designation)
            return false;
        if (firstYearOnly && !f.isFirstYearFaculty)
            return false;
        if (statusFilter !== "ALL") {
            const currentStatus = f.availability?.status || "UNKNOWN";
            if (currentStatus !== statusFilter)
                return false;
        }
        if (qLower &&
            !`${f.fullName} ${f.designation} ${f.qualifications || ""} ${f.specialization || ""} ${f.departmentName} ${f.departmentCode} ${f.cabinNumber || ""} ${f.roomNumber || ""}`
                .toLowerCase()
                .includes(qLower)) {
            return false;
        }
        return true;
    });
    return (<AppShell user={user} title="Faculty Directory & Availability" subtitle="Search Sahyadri teaching faculty, leadership, and supporting staff. Availability defaults to 'Status not updated' until updated.">
      <div className="space-y-6">
        {errorMsg && (<div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800">
            {errorMsg}
          </div>)}

        {hasRealFaculty && (<div className="rounded-2xl bg-blue-50/80 border border-blue-200 px-4 py-3 text-xs text-blue-950 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"/>
            <div className="leading-relaxed">
              <strong>Source Transparency:</strong> Directory records are transcribed from{" "}
              <code>college map.pdf</code> department boards (p.15, 22–23, 25–26, 29–30, 32, 34–35, 38–41, 47, 49).
              This PDF does <strong>not</strong> include every current faculty member (full boards for ME, CE, Robotics &amp; CSE AI/ML are absent), nor individual cabins, official emails, or consultation timings. Directory listings never grant Firebase login or admin privileges.
            </div>
          </div>)}

        {(activeRole === "FACULTY" || activeRole === "ADMIN") && myEditableFaculty && (<form onSubmit={handleUpdateAvailability} className="bg-[#0f274a] text-white rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-300">
                  <Radio className="w-3.5 h-3.5"/> Faculty Availability Controls
                </span>
                <h2 className="text-lg font-bold mt-0.5">{myEditableFaculty.fullName}</h2>
                <p className="text-xs text-slate-300">
                  Updates sync in real time to Firebase Realtime Database.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs bg-white/10 px-3 py-1.5 rounded-xl">
                <input type="checkbox" checked={availForm.isVisible} onChange={(e) => setAvailForm({ ...availForm, isVisible: e.target.checked })}/>
                Visible to students
              </label>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Status</label>
                <select value={availForm.status} onChange={(e) => setAvailForm({ ...availForm, status: e.target.value })} className="w-full rounded-xl px-3 py-2 bg-white text-slate-900 font-semibold">
                  {Object.entries(STATUS_META).map(([k, v]) => (<option key={k} value={k}>
                      {v.label}
                    </option>))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Current Location</label>
                <input value={availForm.currentLocation} onChange={(e) => setAvailForm({ ...availForm, currentLocation: e.target.value })} placeholder="e.g. Room 039 / Lab 213" className="w-full rounded-xl px-3 py-2 bg-white text-slate-900"/>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Consultation Hours
                </label>
                <input value={availForm.consultationHours} onChange={(e) => setAvailForm({ ...availForm, consultationHours: e.target.value })} placeholder="Optional hours" className="w-full rounded-xl px-3 py-2 bg-white text-slate-900"/>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Auto-Expire After</label>
                <select value={availForm.expiresInMinutes} onChange={(e) => setAvailForm({ ...availForm, expiresInMinutes: e.target.value })} className="w-full rounded-xl px-3 py-2 bg-white text-slate-900">
                  <option value="60">1 hour</option>
                  <option value="180">3 hours</option>
                  <option value="480">8 hours</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <input value={availForm.customNote} onChange={(e) => setAvailForm({ ...availForm, customNote: e.target.value })} placeholder="Optional note for students..." className="flex-1 rounded-xl px-3 py-2 bg-white text-slate-900 text-xs"/>
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#091a34] font-bold text-xs shrink-0 transition">
                {availSaved ? <Check className="w-4 h-4"/> : null}
                {availSaved ? "Availability Published" : "Update Availability Status"}
              </button>
            </div>
          </form>)}

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
            { key: "TEACHING", label: `Teaching Faculty (${teachingCount})` },
            { key: "LEADERSHIP", label: `Leadership & Admin (${leadershipCount})` },
            { key: "SUPPORTING", label: `Supporting Staff (${supportingCount})` },
            { key: "ALL", label: `All (${baseList.length})` },
        ].map((tab) => (<button key={tab.key} type="button" onClick={() => setStaffGroup(tab.key)} className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${staffGroup === tab.key
                ? "bg-[#0f274a] text-white border-[#0f274a]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                {tab.label}
              </button>))}
          </div>

          <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2 bg-slate-50 focus-within:bg-white">
            <Search className="w-4 h-4 text-slate-400 shrink-0"/>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search faculty name, qualification, HOD, coordinator, or department..." className="w-full min-w-0 bg-transparent text-sm focus:outline-none"/>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department" className="w-full sm:w-auto max-w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Departments ({departments.length})</option>
              {departments.map(([code, name]) => (<option key={code} value={code}>
                  {code} — {name}
                  {INCOMPLETE_DEPTS.has(code) ? " (Incomplete)" : ""}
                </option>))}
            </select>

            <select value={designation} onChange={(e) => setDesignation(e.target.value)} aria-label="Filter by role" className="w-full sm:w-auto max-w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">All Roles</option>
              <option value="LEADERSHIP">Leadership &amp; Key Functionaries</option>
              <option value="HOD">Heads of Department (HOD)</option>
              <option value="COORDINATOR">Department Coordinators</option>
              <option value="FACULTY">Teaching Faculty</option>
              <option value="SUPPORTING">Supporting Staff</option>
            </select>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by availability" className="w-full sm:w-auto max-w-full min-w-0 rounded-xl border border-slate-300 px-3 py-2 bg-white font-medium">
              <option value="ALL">Any Availability</option>
              {Object.entries(STATUS_META).map(([k, v]) => (<option key={k} value={k}>
                  {v.label}
                </option>))}
            </select>

            <button type="button" onClick={() => setFirstYearOnly(!firstYearOnly)} className={`px-3 py-2 rounded-xl font-semibold border transition ${firstYearOnly
            ? "bg-teal-600 text-white border-teal-600"
            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
              First-Year Faculty
            </button>

            {hasRealFaculty && faculties.some((f) => f.isDemo) && (<label className="inline-flex items-center gap-1.5 text-xs text-slate-600 ml-auto">
                <input type="checkbox" checked={hideDemo} onChange={(e) => setHideDemo(e.target.checked)}/>
                Hide demo records
              </label>)}
          </div>

          {INCOMPLETE_DEPTS.has(dept) && (<div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0"/>
              Incomplete coverage: the full faculty board for <strong>{dept}</strong> is not included in <code>college map.pdf</code>.
            </div>)}
        </div>

        {displayed.length === 0 ? (<div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 border border-slate-200 space-y-2">
            <Users className="w-8 h-8 text-slate-300 mx-auto"/>
            <p>
              No matching records found. Try switching tabs (Teaching / Supporting / Leadership) or importing the real Sahyadri dataset from <code>/admin</code>.
            </p>
          </div>) : (<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {displayed.map((f) => {
                const stKey = f.availability?.status || "UNKNOWN";
                const st = STATUS_META[stKey] || STATUS_META.UNKNOWN;
                const initials = f.fullName
                    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.|Prof\.)\s*/i, "")
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")
                    .toUpperCase();
                return (<article key={f.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between gap-4 hover:border-teal-200 transition">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-11 w-11 rounded-2xl bg-[#0f274a] text-white font-bold text-sm flex items-center justify-center shrink-0 ring-2 ring-offset-2 ${st.ring}`}>
                          {initials || "FC"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0f274a] leading-snug">
                            {f.fullName}
                          </h3>
                          <p className="text-xs text-slate-600">{f.designation}</p>
                          <p className="text-[11px] font-semibold text-teal-700 mt-0.5">
                            {f.departmentCode} — {f.departmentName}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${st.badge}`}>
                        <span className={`h-2 w-2 rounded-full ${st.dot}`}/>
                        {st.label}
                      </span>
                      {f.staffType === "SUPPORTING" && (<span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
                          Supporting Staff
                        </span>)}
                      {f.isFirstYearFaculty && (<span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">
                          First-Year
                        </span>)}
                      {f.isDemo && (<span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                          Synthetic Demo
                        </span>)}
                      {f.sourcePages && f.sourcePages.length > 0 && (<span className="px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200 text-[10px]">
                          PDF p.{f.sourcePages.join(", ")}
                        </span>)}
                    </div>

                    {f.availability?.customNote && (<p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                        {f.availability.customNote}
                      </p>)}

                    <div className="text-xs text-slate-600 space-y-1">
                      {f.qualifications && (<div>
                          <strong>Qualifications:</strong> {f.qualifications}
                        </div>)}
                      {f.specialization && (<div>
                          <strong>Specialization:</strong> {f.specialization}
                        </div>)}
                      <div>
                        <strong>Location:</strong>{" "}
                        {f.buildingName || "Not listed"}
                        {f.floorLabel ? ` • ${f.floorLabel}` : ""}
                      </div>
                      <div>
                        <strong>Cabin:</strong>{" "}
                        {f.cabinNumber || "Individual cabin not listed on board"}
                      </div>
                      {f.availability?.consultationHours || f.consultationHours ? (<div>
                          <strong>Consultation Hours:</strong>{" "}
                          {f.availability?.consultationHours || f.consultationHours}
                        </div>) : null}
                      {f.officialEmail && (<div>
                          <strong>Official Email:</strong> {f.officialEmail}
                        </div>)}
                      {f.availability?.lastUpdatedAt && stKey !== "UNKNOWN" && (<div className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3"/> Updated{" "}
                          {new Date(f.availability.lastUpdatedAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                        </div>)}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    {f.cabinNumber ? (<Link href={`/navigation?room=${encodeURIComponent(f.cabinNumber)}`} className="w-full py-2 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition">
                        <MapPin className="w-3.5 h-3.5"/>
                        Find Cabin (Room {f.cabinNumber})
                      </Link>) : f.roomNumber ? (<Link href={`/navigation?room=${encodeURIComponent(f.roomNumber)}`} className="w-full py-2 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition">
                        <MapPin className="w-3.5 h-3.5"/>
                        Find Department (Room {f.roomNumber})
                      </Link>) : (<span className="block w-full py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-medium text-center">
                        Office room number not listed in PDF
                      </span>)}
                    <button type="button" onClick={() => setCorrectionTarget(f)} className="w-full py-1.5 rounded-xl text-[11px] font-semibold text-amber-800 hover:bg-amber-50 inline-flex items-center justify-center gap-1">
                      <AlertTriangle className="w-3 h-3"/> Report Faculty Detail Correction
                    </button>
                  </div>
                </article>);
            })}
          </div>)}
      </div>

      {correctionTarget && (<CorrectionModal open={Boolean(correctionTarget)} onClose={() => setCorrectionTarget(null)} reporter={{ uid, name: activeName }} targetType="FACULTY" targetId={correctionTarget.id} targetLabel={`${correctionTarget.fullName} (${correctionTarget.departmentCode})`}/>)}
    </AppShell>);
}
