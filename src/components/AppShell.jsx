"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BookOpen, Bot, CalendarClock, ChevronLeft, ChevronRight, Compass, Globe, GraduationCap, HandHelping, LayoutDashboard, LogOut, MapPin, Megaphone, Menu, PackageSearch, Search, ShieldCheck, Sparkles, User as UserIcon, Users, X, } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ProtectedRoute } from "./ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { markNotificationsRead, searchAuthorizedCampusData, subscribeNotifications, } from "@/lib/rtdb-service";
export function AppShell({ user, title, subtitle, children, allowedRoles, }) {
    const pathname = usePathname();
    const router = useRouter();
    const { logout: firebaseLogout, profile: authProfile } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [notifOpen, setNotifOpen] = useState(false);
    const [sessionOpen, setSessionOpen] = useState(false);
    const searchRef = useRef(null);
    const effectiveUser = authProfile
        ? {
            ...user,
            id: authProfile.uid,
            fullName: authProfile.fullName || user.fullName,
            email: authProfile.email || user.email,
            role: authProfile.role,
            isDemo: authProfile.isDemo,
            emailVerified: authProfile.emailVerified,
            membershipStatus: authProfile.membershipStatus,
            notifyAnnouncements: authProfile.notifyAnnouncements,
            notifyDeadlines: authProfile.notifyDeadlines,
            notifyAssistance: authProfile.notifyAssistance,
            notifyLostFound: authProfile.notifyLostFound,
            hideContactDetails: authProfile.hideContactDetails,
            studentProfile: authProfile.studentProfile
                ? {
                    id: authProfile.uid,
                    usn: authProfile.studentProfile.usn,
                    branch: authProfile.studentProfile.branch,
                    admissionYear: authProfile.studentProfile.admissionYear,
                    semester: authProfile.studentProfile.semester,
                    studentType: authProfile.studentProfile.studentType,
                    hostelBlock: authProfile.studentProfile.hostelBlock,
                    bio: authProfile.studentProfile.bio ?? null,
                }
                : user.studentProfile,
        }
        : user;
    const navItems = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/assistant", label: "Campusmate AI", icon: Bot },
        { href: "/academics", label: "My Academics (InPulse)", icon: GraduationCap },
        { href: "/resources", label: "Academic Resources", icon: BookOpen },
        { href: "/announcements", label: "Announcements", icon: Megaphone },
        { href: "/reminders", label: "Deadline Reminders", icon: CalendarClock },
        { href: "/lost-found", label: "Lost & Found", icon: PackageSearch },
        { href: "/navigation", label: "Campus & Lab Finder", icon: MapPin },
        { href: "/faculty", label: "Faculty Directory", icon: Users },
        { href: "/hostel-assistance", label: "Hostel Assistance", icon: HandHelping },
        { href: "/notifications", label: "Notifications", icon: Bell },
        { href: "/impact", label: "Community & SDGs", icon: Globe },
        { href: "/profile", label: "Profile & Settings", icon: UserIcon },
    ];
    if (effectiveUser.role === "FACULTY" || effectiveUser.role === "ADMIN") {
        navItems.push({ href: "/faculty-portal", label: "Faculty Portal", icon: UserIcon });
    }
    if (effectiveUser.role === "ADMIN") {
        navItems.push({ href: "/admin", label: "Admin Console", icon: ShieldCheck });
    }
    useEffect(() => {
        if (!effectiveUser.id)
            return;
        const unsub = subscribeNotifications(effectiveUser.id, (list) => setNotifications(list), () => { });
        return () => unsub();
    }, [effectiveUser.id]);
    useEffect(() => {
        const q = searchQuery.trim();
        if (q.length < 2) {
            setSearchResults(null);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await searchAuthorizedCampusData(q, {
                    uid: effectiveUser.id,
                    role: effectiveUser.role,
                });
                setSearchResults(res);
                setSearchOpen(true);
            }
            catch {
                // non-fatal when RTDB rules locked
            }
        }, 220);
        return () => clearTimeout(timer);
    }, [searchQuery, effectiveUser.id, effectiveUser.role]);
    useEffect(() => {
        function handleClickOutside(e) {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setSearchOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    async function handleLogout() {
        await firebaseLogout();
        router.replace("/login");
    }
    async function markAllNotificationsRead() {
        const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
        if (unreadIds.length === 0)
            return;
        await markNotificationsRead(effectiveUser.id, unreadIds).catch(() => { });
    }
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    const roleBadge = effectiveUser.role === "ADMIN"
        ? "Administrator"
        : effectiveUser.role === "FACULTY"
            ? "Faculty"
            : effectiveUser.role === "GUEST"
                ? "Guest (Unenrolled)"
                : effectiveUser.studentProfile?.studentType === "HOSTEL"
                    ? "Hostel Student"
                    : effectiveUser.studentProfile?.studentType === "DAY_SCHOLAR"
                        ? "Day Scholar"
                        : "Student";
    const content = (<div className="min-h-screen flex bg-[#f4f6fa] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col bg-[#0f274a] text-white transition-all duration-200 shrink-0 sticky top-0 h-screen ${collapsed ? "w-[76px]" : "w-64"}`}>
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <BrandLogo href="/dashboard" compact={collapsed} light/>
          <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar" className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition">
            {collapsed ? <ChevronRight className="w-4 h-4"/> : <ChevronLeft className="w-4 h-4"/>}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (<Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${active
                    ? "bg-teal-600 text-white shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="w-4 h-4 shrink-0"/>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>);
        })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition">
            <LogOut className="w-4 h-4 shrink-0"/>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (<div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)}/>
          <aside className="relative w-72 max-w-[85vw] bg-[#0f274a] text-white h-full flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <BrandLogo href="/dashboard" light/>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (<Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${active
                        ? "bg-teal-600 text-white"
                        : "text-slate-200 hover:bg-white/10 hover:text-white"}`}>
                    <Icon className="w-4 h-4 shrink-0"/>
                    <span>{item.label}</span>
                  </Link>);
            })}
            </nav>
            <div className="p-3 border-t border-white/10">
              <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10">
                <LogOut className="w-4 h-4"/>
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>)}

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen} className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0">
              <Menu className="w-5 h-5"/>
            </button>
            <div className="lg:hidden shrink-0">
              <BrandLogo href="/dashboard" compact/>
            </div>
            <div ref={searchRef} className="relative flex-1 min-w-0 sm:max-w-sm md:max-w-md">
              <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-100/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/30 border border-slate-200 rounded-xl px-2.5 sm:px-3 py-1.5 transition min-w-0">
                <Search className="w-4 h-4 text-slate-400 shrink-0"/>
                <input type="search" aria-label="Search campus resources" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => searchResults && setSearchOpen(true)} placeholder="Search rooms, labs, faculty, notes..." className="w-full min-w-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"/>
              </div>

              {searchOpen && searchResults && (<div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 max-h-[70vh] overflow-y-auto z-50 space-y-3">
                  {searchResults.rooms.length === 0 &&
                searchResults.laboratories.length === 0 &&
                searchResults.faculty.length === 0 &&
                searchResults.resources.length === 0 &&
                searchResults.announcements.length === 0 &&
                searchResults.lostFound.length === 0 ? (<p className="text-xs text-slate-500 px-2 py-2">
                      No matches found for &ldquo;{searchQuery}&rdquo;.
                    </p>) : (<>
                      {searchResults.laboratories.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Laboratories
                          </p>
                          {searchResults.laboratories.map((lab) => (<Link key={lab.id} href={`/navigation?room=${encodeURIComponent(lab.roomNumber)}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm">
                              <span className="font-medium text-slate-800">
                                {lab.name} ({lab.roomNumber})
                              </span>
                              <span className="text-xs text-teal-700">{lab.abbreviation}</span>
                            </Link>))}
                        </div>)}
                      {searchResults.rooms.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Campus Rooms
                          </p>
                          {searchResults.rooms.map((r) => (<Link key={r.id} href={`/navigation?room=${encodeURIComponent(r.roomNumber)}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm">
                              <span className="font-medium text-slate-800">
                                {r.name} ({r.roomNumber})
                              </span>
                              <span className="text-xs text-teal-700">{r.floorName}</span>
                            </Link>))}
                        </div>)}
                      {searchResults.faculty.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Faculty Directory
                          </p>
                          {searchResults.faculty.map((f) => (<Link key={f.id} href={`/faculty?q=${encodeURIComponent(f.fullName)}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm">
                              <span className="font-medium text-slate-800">{f.fullName}</span>
                              <span className="text-xs text-slate-500">{f.departmentName}</span>
                            </Link>))}
                        </div>)}
                      {searchResults.resources.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Academic Resources
                          </p>
                          {searchResults.resources.map((res) => (<Link key={res.id} href={`/resources?q=${encodeURIComponent(res.subject)}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm">
                              <span className="truncate font-medium text-slate-800">{res.title}</span>
                              <span className="text-xs text-slate-500 shrink-0 ml-2">
                                {res.branch} S{res.semester}
                              </span>
                            </Link>))}
                        </div>)}
                      {searchResults.announcements.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Announcements
                          </p>
                          {searchResults.announcements.map((a) => (<Link key={a.id} href="/announcements" onClick={() => setSearchOpen(false)} className="block px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm text-slate-800 truncate">
                              {a.title}
                            </Link>))}
                        </div>)}
                      {searchResults.lostFound.length > 0 && (<div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1">
                            Lost &amp; Found
                          </p>
                          {searchResults.lostFound.map((lf) => (<Link key={lf.id} href="/lost-found" onClick={() => setSearchOpen(false)} className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 text-sm">
                              <span className="truncate font-medium text-slate-800">{lf.title}</span>
                              <span className="text-xs text-slate-500">{lf.type}</span>
                            </Link>))}
                        </div>)}
                    </>)}
                </div>)}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Firebase Session Pill */}
            <div className="relative">
              <button type="button" onClick={() => {
            setSessionOpen(!sessionOpen);
            setNotifOpen(false);
        }} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition">
                <Sparkles className="w-3.5 h-3.5 text-teal-600"/>
                <span className="hidden md:inline">Firebase Live</span>
              </button>

              {sessionOpen && (<div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Firebase Session
                    </span>
                    <button type="button" onClick={() => setSessionOpen(false)} className="text-slate-400 hover:text-slate-700">
                      <X className="w-4 h-4"/>
                    </button>
                  </div>
                  <div className="px-1 space-y-1.5 text-xs text-slate-600">
                    <div>
                      <strong>Role:</strong> {roleBadge}
                    </div>
                    <div>
                      <strong>Membership:</strong>{" "}
                      {effectiveUser.membershipStatus || "PENDING_ENROLLMENT"}
                    </div>
                    <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      Connected to Firebase Authentication &amp; Firebase Realtime Database (`campusmate-sprint-2`).
                    </p>
                  </div>
                </div>)}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button type="button" onClick={() => {
            setNotifOpen(!notifOpen);
            setSessionOpen(false);
        }} aria-label="Notifications" aria-expanded={notifOpen} className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition">
                <Bell className="w-4 h-4"/>
                {unreadCount > 0 && (<span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>)}
              </button>

              {notifOpen && (<div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifications
                    </span>
                    {unreadCount > 0 && (<button type="button" onClick={markAllNotificationsRead} className="text-xs font-medium text-teal-700 hover:underline">
                        Mark all read
                      </button>)}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 mt-1">
                    {notifications.length === 0 ? (<p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>) : (notifications.map((n) => (<Link key={n.id} href={n.link || "/notifications"} onClick={() => setNotifOpen(false)} className={`block py-2.5 px-2 rounded-lg hover:bg-slate-50 ${n.isRead ? "opacity-75" : "bg-teal-50/40"}`}>
                          <div className="text-xs font-semibold text-slate-800">{n.title}</div>
                          <div className="text-xs text-slate-500 line-clamp-2">{n.message}</div>
                        </Link>)))}
                  </div>
                  <div className="border-t border-slate-100 pt-2 mt-1 text-center">
                    <Link href="/notifications" onClick={() => setNotifOpen(false)} className="text-xs font-semibold text-teal-700 hover:underline">
                      View all notifications →
                    </Link>
                  </div>
                </div>)}
            </div>

            {/* Profile Link */}
            <Link href="/profile" className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
              <div className="h-7 w-7 rounded-lg bg-[#0f274a] text-white text-xs font-bold flex items-center justify-center">
                {effectiveUser.fullName
            .split(" ")
            .slice(0, 2)
            .map((p) => p[0])
            .join("")
            .toUpperCase()}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {effectiveUser.fullName}
                </div>
                <div className="text-[10px] text-slate-500">{roleBadge}</div>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Title Header */}
        <div className="px-4 lg:px-8 pt-6 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#0f274a] tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>}
          </div>
          {effectiveUser.isDemo && (<span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
              <Compass className="w-3.5 h-3.5"/>
              Controlled Demo Account ({roleBadge})
            </span>)}
        </div>

        {/* Main Body */}
        <main className="flex-1 px-4 lg:px-8 py-4 pb-12">{children}</main>
      </div>
    </div>);
    return <ProtectedRoute allowedRoles={allowedRoles}>{content}</ProtectedRoute>;
}
