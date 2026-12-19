"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, BookOpen, Bot, CalendarClock, Compass, ExternalLink, GraduationCap, HandHelping, MapPin, Megaphone, PackageSearch, Search, Users, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CampusWeatherCard } from "@/components/CampusWeatherCard";
import { useAuth } from "@/context/AuthContext";
import { formatRtdbError, subscribeAnnouncementReads, subscribeAnnouncements, subscribeAssistanceRequests, subscribeFacultyDirectory, subscribeLostFoundItems, subscribeResources, subscribeUserReminders, subscribeUserResourceBookmarks, } from "@/lib/rtdb-service";
const AVAILABILITY_DOT = {
    AVAILABLE_IN_CABIN: {
        label: "Available in Cabin",
        dot: "bg-emerald-500",
        badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    AVAILABLE_FOR_CONSULTATION: {
        label: "Available for Consultation",
        dot: "bg-blue-500",
        badge: "bg-blue-50 text-blue-800 border-blue-200",
    },
    IN_CLASS: {
        label: "In Class",
        dot: "bg-amber-500",
        badge: "bg-amber-50 text-amber-800 border-amber-200",
    },
    BUSY_IN_MEETING: {
        label: "Busy / Meeting",
        dot: "bg-rose-500",
        badge: "bg-rose-50 text-rose-800 border-rose-200",
    },
    AWAY_FROM_CABIN: {
        label: "Away from Cabin",
        dot: "bg-purple-500",
        badge: "bg-purple-50 text-purple-800 border-purple-200",
    },
    UNKNOWN: {
        label: "Availability Unknown",
        dot: "bg-slate-400",
        badge: "bg-slate-100 text-slate-700 border-slate-200",
    },
};
export function DashboardClient({ user }) {
    const router = useRouter();
    const { profile: authProfile } = useAuth();
    const uid = authProfile?.uid || user.id;
    const [announcements, setAnnouncements] = useState([]);
    const [readSet, setReadSet] = useState(new Set());
    const [reminders, setReminders] = useState([]);
    const [resources, setResources] = useState([]);
    const [bookmarkSet, setBookmarkSet] = useState(new Set());
    const [lostFound, setLostFound] = useState([]);
    const [assistance, setAssistance] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dbError, setDbError] = useState(null);
    const [navSearch, setNavSearch] = useState("");
    useEffect(() => {
        if (!uid)
            return;
        setLoading(true);
        const onErr = (err) => {
            setDbError(formatRtdbError(err));
            setLoading(false);
        };
        const u1 = subscribeAnnouncements((list) => {
            setAnnouncements(list);
            setLoading(false);
        }, onErr);
        const u2 = subscribeAnnouncementReads(uid, (setIds) => setReadSet(setIds), onErr);
        const u3 = subscribeUserReminders(uid, (list) => setReminders(list), onErr);
        const u4 = subscribeResources((list) => setResources(list), onErr);
        const u5 = subscribeUserResourceBookmarks(uid, (setIds) => setBookmarkSet(setIds), onErr);
        const u6 = subscribeLostFoundItems((list) => setLostFound(list), onErr);
        const u7 = subscribeAssistanceRequests((list) => setAssistance(list), onErr);
        const u8 = subscribeFacultyDirectory((list) => setFaculty(list), onErr);
        return () => {
            u1();
            u2();
            u3();
            u4();
            u5();
            u6();
            u7();
            u8();
        };
    }, [uid]);
    const todayStr = new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());
    const shortcuts = [
        { href: "/assistant", label: "Campusmate AI", icon: Bot, tone: "bg-teal-600/15 text-teal-800" },
        { href: "/academics", label: "My Academics (InPulse)", icon: GraduationCap, tone: "bg-teal-600/10 text-teal-800" },
        { href: "/resources", label: "Academic Resources", icon: BookOpen, tone: "bg-blue-50 text-[#0f274a]" },
        { href: "/announcements", label: "Announcements", icon: Megaphone, tone: "bg-teal-50 text-teal-800" },
        { href: "/reminders", label: "Deadline Reminders", icon: CalendarClock, tone: "bg-amber-50 text-amber-800" },
        { href: "/lost-found", label: "Lost & Found", icon: PackageSearch, tone: "bg-indigo-50 text-indigo-800" },
        { href: "/navigation", label: "Campus & Lab Finder", icon: MapPin, tone: "bg-emerald-50 text-emerald-800" },
        { href: "/faculty", label: "Faculty Directory", icon: Users, tone: "bg-sky-50 text-sky-800" },
        { href: "/hostel-assistance", label: "Hostel Assistance", icon: HandHelping, tone: "bg-purple-50 text-purple-800" },
    ];
    const upcomingDeadlines = reminders.filter((r) => !r.isCompleted).slice(0, 5);
    const approvedResources = resources.filter((r) => r.approvalStatus === "APPROVED" || r.uploaderUid === uid);
    const activeAssistance = assistance.filter((a) => a.status === "OPEN" || a.requesterUid === uid || a.helperUid === uid);
    function handleNavQuickSearch(e) {
        e.preventDefault();
        if (!navSearch.trim()) {
            router.push("/navigation");
            return;
        }
        router.push(`/navigation?q=${encodeURIComponent(navSearch.trim())}`);
    }
    const firstName = (authProfile?.fullName || user.fullName).split(" ")[0];
    const studentMeta = authProfile?.studentProfile ?? user.studentProfile;
    return (<AppShell user={user} title={`Welcome back, ${firstName}`} subtitle={`${todayStr}${studentMeta
            ? ` • ${studentMeta.branch} Semester ${studentMeta.semester} (${studentMeta.usn})`
            : ""}`}>
      <div className="space-y-6">
        {dbError && (<div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5"/>
            <span>{dbError}</span>
          </div>)}

        {/* Top Hero Shortcut & Quick Campus Search Row */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 min-w-0 bg-[#0f274a] text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  <Compass className="w-3.5 h-3.5 shrink-0"/>
                  Smart Campus Navigator &amp; Lab Finder
                </span>
                <h2 className="text-xl font-bold mt-1">
                  Find Classrooms, Labs, Cabins &amp; Facilities
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Try searching Room 213 (Physics Lab), Room 119 (Main Library), Room 215 (Chemistry Lab), or Room 039 (CSE Dept).
                </p>
              </div>
              <Link href="/navigation" className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#091a34] font-bold text-xs transition shrink-0">
                Open Floor Maps
              </Link>
            </div>
            <form onSubmit={handleNavQuickSearch} className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 min-w-0 flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5">
                <Search className="w-4 h-4 text-teal-300 shrink-0"/>
                <input type="text" value={navSearch} onChange={(e) => setNavSearch(e.target.value)} placeholder="Jump to room or lab (e.g. 213, 126, CSE)..." className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-slate-300 focus:outline-none"/>
              </div>
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-white text-[#0f274a] text-sm font-semibold hover:bg-slate-100 transition shrink-0">
                Locate
              </button>
            </form>
          </div>

          {/* Personal Activity Summary */}
          <div className="lg:col-span-5 min-w-0 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Live Activity Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 mt-4">
              {[
            { label: "Pending Deadlines", value: upcomingDeadlines.length, href: "/reminders" },
            { label: "Bookmarked Notes", value: bookmarkSet.size, href: "/resources" },
            { label: "Active Assistance", value: activeAssistance.length, href: "/hostel-assistance" },
            { label: "Lost & Found Open", value: lostFound.filter((l) => l.status !== "RECOVERED").length, href: "/lost-found" },
        ].map((stat) => (<Link key={stat.label} href={stat.href} className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300 transition">
                  <div className="text-2xl font-extrabold text-[#0f274a]">
                    {loading ? "…" : stat.value}
                  </div>
                  <div className="text-xs font-medium text-slate-600 mt-0.5">{stat.label}</div>
                </Link>))}
            </div>
          </div>
        </section>

        {/* Quick-Access Shortcuts */}
        <section>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
            {shortcuts.map((item) => {
            const Icon = item.icon;
            return (<Link key={item.href} href={item.href} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-teal-300 hover:shadow-sm transition flex flex-col items-start gap-2.5 min-w-0">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                    <Icon className="w-4 h-4"/>
                  </div>
                  <span className="text-xs font-bold text-[#0f274a] leading-snug">
                    {item.label}
                  </span>
                </Link>);
        })}
          </div>
        </section>

        {/* Phase 8: Live Campus Weather (Open-Meteo) & Official InPulse Redirect */}
        <section className="grid lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 min-w-0">
            <CampusWeatherCard />
          </div>
          <div className="lg:col-span-4 min-w-0 bg-gradient-to-br from-[#0f274a] to-[#0f4c5c] text-white rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-teal-200 text-[11px] font-semibold">
                <GraduationCap className="w-3.5 h-3.5"/>
                InPulse Portal
              </div>
              <h2 className="text-lg font-extrabold leading-snug">
                Academic Results &amp; Attendance
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed">
                Check your official attendance percentage, internal marks, and semester results
                directly on the institutional InPulse portal. Campusmate never collects InPulse
                credentials or copies student academic records.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <a href="https://app.inpulse.education/signin" target="_blank" rel="noopener noreferrer" className="w-full py-2.5 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#091a34] font-bold text-xs inline-flex items-center justify-center gap-2 transition">
                Open InPulse Portal <ExternalLink className="w-3.5 h-3.5"/>
              </a>
              <Link href="/academics" className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition">
                View Privacy &amp; Details <ArrowRight className="w-3.5 h-3.5"/>
              </Link>
              <Link href="/assistant" className="w-full py-2 px-4 rounded-xl bg-white text-[#0f274a] hover:bg-slate-100 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition">
                <Bot className="w-3.5 h-3.5 text-teal-700"/>
                Ask Campusmate AI
              </Link>
            </div>
          </div>
        </section>

        {/* Core Modules Summary Grid */}
        <section className="grid lg:grid-cols-3 gap-5">
          {/* Announcements */}
          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0f274a]">Latest Announcements</h3>
                <Link href="/announcements" className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3"/>
                </Link>
              </div>
              <div className="space-y-2.5">
                {announcements.length === 0 ? (<p className="text-xs text-slate-500 py-4 text-center">No announcements published yet.</p>) : (announcements.slice(0, 4).map((ann) => (<Link key={ann.id} href="/announcements" className="block p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300 transition">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-teal-700">
                          {ann.category.replace(/_/g, " ")}
                        </span>
                        {!readSet.has(ann.id) && (<span className="px-2 py-0.5 rounded-full bg-teal-600 text-white font-semibold text-[10px]">
                            Unread
                          </span>)}
                      </div>
                      <div className="text-xs font-semibold text-slate-800 mt-1 line-clamp-2">
                        {ann.title}
                      </div>
                    </Link>)))}
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#0f274a]">Upcoming Deadlines</h3>
              <Link href="/reminders" className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
                Planner <ArrowRight className="w-3 h-3"/>
              </Link>
            </div>
            <div className="space-y-2.5">
              {upcomingDeadlines.length === 0 ? (<p className="text-xs text-slate-500 py-6 text-center">
                  No pending reminders. Add one in Deadline Reminders!
                </p>) : (upcomingDeadlines.map((d) => {
            const days = Math.ceil((new Date(d.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            return (<Link key={d.id} href="/reminders" className="block p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300 transition">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">{d.subject}</span>
                        <span className={`font-bold ${days < 0 ? "text-rose-600" : days <= 2 ? "text-amber-600" : "text-teal-700"}`}>
                          {days < 0 ? "Overdue" : days === 0 ? "Due Today" : `${days}d left`}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 mt-1">{d.title}</div>
                    </Link>);
        }))}
            </div>
          </div>

          {/* Faculty Availability Overview */}
          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#0f274a]">Faculty Availability</h3>
              <Link href="/faculty" className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
                Directory <ArrowRight className="w-3 h-3"/>
              </Link>
            </div>
            <div className="space-y-2.5">
              {faculty.length === 0 ? (<p className="text-xs text-slate-500 py-4 text-center">No faculty records loaded yet.</p>) : (faculty.slice(0, 6).map((f) => {
            const st = AVAILABILITY_DOT[f.availability?.status || "UNKNOWN"];
            return (<Link key={f.id} href={`/faculty?q=${encodeURIComponent(f.fullName)}`} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300 transition">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-800 truncate">{f.fullName}</div>
                        <div className="text-[11px] text-slate-500">{f.departmentCode}</div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${st.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`}/>
                        {st.label}
                      </span>
                    </Link>);
        }))}
            </div>
          </div>
        </section>

        {/* Bottom Summary Row: Recent Resources, Lost & Found, Hostel Assistance */}
        <section className="grid lg:grid-cols-3 gap-5">
          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0f274a]">Recent Study Materials</h3>
              <Link href="/resources" className="text-xs font-semibold text-teal-700 hover:underline">
                Browse
              </Link>
            </div>
            <div className="space-y-2">
              {approvedResources.length === 0 ? (<p className="text-xs text-slate-500 py-3">No study materials uploaded yet.</p>) : (approvedResources.slice(0, 4).map((r) => (<Link key={r.id} href="/resources" className="block p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300">
                    <div className="text-xs font-semibold text-slate-800 truncate">{r.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {r.subject} • {r.branch} Sem {r.semester}
                    </div>
                  </Link>)))}
            </div>
          </div>

          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0f274a]">Recent Lost &amp; Found</h3>
              <Link href="/lost-found" className="text-xs font-semibold text-teal-700 hover:underline">
                Open Board
              </Link>
            </div>
            <div className="space-y-2">
              {lostFound.length === 0 ? (<p className="text-xs text-slate-500 py-3">No Lost &amp; Found posts yet.</p>) : (lostFound.slice(0, 4).map((lf) => (<Link key={lf.id} href="/lost-found" className="block p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className={lf.type === "LOST" ? "text-rose-700" : "text-teal-700"}>
                        {lf.type}
                      </span>
                      <span className="text-slate-500">{lf.status}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">{lf.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{lf.locationName}</div>
                  </Link>)))}
            </div>
          </div>

          <div className="min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0f274a]">Hostel–Day Scholar Assistance</h3>
              <Link href="/hostel-assistance" className="text-xs font-semibold text-teal-700 hover:underline">
                View Requests
              </Link>
            </div>
            <div className="space-y-2">
              {assistance.length === 0 ? (<p className="text-xs text-slate-500 py-3">No assistance requests yet.</p>) : (assistance.slice(0, 4).map((a) => (<Link key={a.id} href="/hostel-assistance" className="block p-3 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-teal-300">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="text-teal-700">{a.status.replace(/_/g, " ")}</span>
                      <span className="text-slate-500">{a.urgency}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                      {a.itemName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Pickup: {a.collectionPoint}
                    </div>
                  </Link>)))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>);
}
