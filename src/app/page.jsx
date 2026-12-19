import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Compass, Globe, HandHelping, MapPin, Megaphone, PackageSearch, ShieldCheck, Sparkles, Users, } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
const SEVEN_FEATURES = [
    {
        icon: BookOpen,
        title: "Academic Resources",
        desc: "Structured repository of class notes, PYQs, internal papers, and lab manuals with built-in PDF preview and bookmarking.",
        tag: "SDG 4 • Education",
    },
    {
        icon: Megaphone,
        title: "Announcements",
        desc: "Categorized campus updates for exams, placements, departments, and clubs with pinned alerts and read tracking.",
        tag: "Centralized Notices",
    },
    {
        icon: CalendarClock,
        title: "Deadline Reminders",
        desc: "Personal academic planner with monthly calendar view, priority tags, overdue alerts, and live submission countdowns.",
        tag: "Time Management",
    },
    {
        icon: PackageSearch,
        title: "Lost & Found",
        desc: "Report lost or found ID cards, calculators, and electronics with privacy-safe claims, match suggestions, and recovery tracking.",
        tag: "SDG 12 • Reuse",
    },
    {
        icon: MapPin,
        title: "Smart Campus Navigation",
        desc: "Interactive Sahyadri campus master plan and Ground-to-Fifth floor maps with Dijkstra indoor routing and actual room photos.",
        tag: "High-Priority Module",
    },
    {
        icon: Users,
        title: "Faculty Directory & Availability",
        desc: "Search Sahyadri faculty across departments, navigate straight to verified cabins, and view live consultation availability.",
        tag: "Instant Guidance",
    },
    {
        icon: HandHelping,
        title: "Hostel–Day Scholar Assistance",
        desc: "Voluntary peer assistance connecting hostel residents with day scholars for essential stationery and academic supplies.",
        tag: "SDG 10 • Inclusion",
    },
];
const CHALLENGES = [
    {
        challenge: "Notes & question papers scattered across dozens of temporary WhatsApp chats",
        solution: "Unified, branch- and semester-filtered Academic Resources library with bookmarking and instant preview.",
    },
    {
        challenge: "Visitors and first-year students struggling to find labs across 6 building floors",
        solution: "Interactive master map + 6 cropped Sahyadri floor plans with Dijkstra step-by-step routing and real doorway photos.",
    },
    {
        challenge: "Students waiting outside cabins without knowing faculty availability or class schedules",
        solution: "Verified faculty directory linked to cabins with clear status badges and consultation windows.",
    },
    {
        challenge: "Hostel residents needing urgent stationery or academic essentials after campus hours",
        solution: "Zero-commission, voluntary Hostel–Day Scholar request workflow with safe campus handoff points.",
    },
];
export default function LandingPage() {
    return (<div className="min-h-screen bg-[#f4f6fa] text-slate-900 overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 shrink">
            <BrandLogo href="/"/>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-[#0f274a] transition">Home</a>
            <a href="#features" className="hover:text-[#0f274a] transition">Features</a>
            <a href="#about" className="hover:text-[#0f274a] transition">About Project</a>
            <Link href="/impact" className="hover:text-[#0f274a] transition">Community Impact</Link>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link href="/login" className="px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#0f274a] hover:bg-slate-100 transition">
              Login
            </Link>
            <Link href="/register" className="px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#0f274a] text-white hover:bg-[#163665] shadow-sm transition">
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-600"/>
              Sahyadri College of Engineering and Management • Community Project
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0f274a] tracking-tight leading-[1.12]">
              Everything You Need.{" "}
              <span className="text-teal-600">One Connected Campus.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Access academic resources, stay informed, explore your campus and connect with your college community through one unified platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/register" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0f274a] text-white font-semibold text-sm hover:bg-[#183b6d] shadow-sm transition">
                Get Started <ArrowRight className="w-4 h-4"/>
              </Link>
              <a href="#features" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-slate-200 transition">
                Explore Features
              </a>
              <Link href="/login?demo=1" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 shadow-sm transition">
                <Compass className="w-4 h-4"/>
                Explore Live Demo
              </Link>
            </div>
            <p className="text-xs text-slate-500">
              <span className="font-semibold text-[#0f274a]">One Campus. One Platform. A Connected Community.</span> — Local academic prototype aligned with SDGs 4, 10 &amp; 12.
            </p>
          </div>

          {/* Laptop & Mobile Dashboard Preview */}
          <div className="lg:col-span-6 relative">
            <div className="bg-[#0f274a] rounded-3xl p-3 sm:p-4 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between px-2 pb-2.5 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-teal-400"/>
                  Campusmate Student Workspace
                </span>
                <span>Sahyadri Main Building • Live Prototype</span>
              </div>
              <div className="bg-[#f4f6fa] rounded-2xl overflow-hidden border border-white/10">
                <img src="/campus/sahyadri-hero.jpg" alt="Sahyadri College of Engineering and Management Main Campus" className="w-full h-44 sm:h-52 object-cover object-center border-b border-slate-200"/>
                <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">Indoor Floors</div>
                    <div className="text-lg font-bold text-[#0f274a]">Ground – 5th</div>
                    <div className="text-[11px] text-teal-700 font-medium">Room 213 &amp; 012 Mapped</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">Directory</div>
                    <div className="text-lg font-bold text-[#0f274a]">130+ Staff</div>
                    <div className="text-[11px] text-teal-700 font-medium">CSE • ISE • ECE • MBA</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                    <div className="text-[11px] font-medium text-slate-500">Core Modules</div>
                    <div className="text-lg font-bold text-[#0f274a]">7 Integrated</div>
                    <div className="text-[11px] text-teal-700 font-medium">Firebase Realtime DB</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Mobile Frame Preview */}
            <div className="hidden sm:block absolute -bottom-8 -right-4 w-56 bg-white rounded-2xl shadow-xl border-2 border-[#0f274a] p-3">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#0f274a] pb-2 border-b border-slate-100">
                <span>Mobile Companion</span>
                <span className="text-teal-600">Route Active</span>
              </div>
              <div className="mt-2 space-y-2 text-[11px]">
                <div className="p-2 rounded-lg bg-teal-50 text-teal-900 font-medium">
                  Physics Lab (213) — 2nd Floor
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                  <span>Verified door photo attached</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seven Core Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Seven Focused Modules
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0f274a] mt-1">
            Built Specifically for Everyday Campus Workflows
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Every feature directly addresses student, faculty, and hostel community needs without unnecessary bloat.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SEVEN_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (<div key={feat.title} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md hover:border-teal-200 transition flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 rounded-xl bg-[#0f274a]/5 text-[#0f274a] flex items-center justify-center">
                      <Icon className="w-5 h-5"/>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0f274a]">{feat.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
                </div>
              </div>);
        })}
        </div>
      </section>

      {/* Challenges & Proposed Solutions */}
      <section id="about" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                About Campusmate
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f274a]">
                Everyday Campus Challenges &amp; Practical Solutions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Campusmate streamlines scattered academic files, college notices, facility discovery, faculty guidance, and peer support inside one secure local web application tailored for Sahyadri College of Engineering and Management.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <img src="/campus/facilities/main-building.jpg" alt="Sahyadri Main Building" className="rounded-xl h-32 w-full object-cover border border-slate-200"/>
                <img src="/campus/facilities/nethravathi-auditorium.jpg" alt="Nethravathi Auditorium" className="rounded-xl h-32 w-full object-cover border border-slate-200"/>
                <img src="/campus/facilities/food-court.jpg" alt="Sahyadri Food Court" className="rounded-xl h-32 w-full object-cover border border-slate-200"/>
                <img src="/campus/facilities/student-lounge-1.jpg" alt="Student Lounge" className="rounded-xl h-32 w-full object-cover border border-slate-200"/>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {CHALLENGES.map((row, idx) => (<div key={idx} className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-5 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Challenge #{idx + 1}
                  </div>
                  <div className="text-sm font-semibold text-slate-800">{row.challenge}</div>
                  <div className="flex items-start gap-2 pt-1 text-sm text-teal-800">
                    <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
                    <span>{row.solution}</span>
                  </div>
                </div>))}
            </div>
          </div>
        </div>
      </section>

      {/* Sustainable Development Goals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Community Benefits &amp; SDGs
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0f274a] mt-1">
              Aligned with UN Sustainable Development Goals
            </h2>
          </div>
          <Link href="/impact" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">
            View Detailed Impact Page <ArrowRight className="w-4 h-4"/>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
                sdg: "SDG 4 — Quality Education",
                color: "border-l-rose-600",
                points: [
                    "Improves organized access to class notes and lab manuals.",
                    "Supports faculty consultation discovery and academic guidance.",
                    "Encourages peer-to-peer collaborative learning.",
                ],
            },
            {
                sdg: "SDG 10 — Reduced Inequalities",
                color: "border-l-pink-600",
                points: [
                    "Gives every newcomer clear navigation across 6 floors and campus facilities.",
                    "Helps hostel students obtain essential items through peer support.",
                    "Bridges hostel residents and day scholars in one shared community.",
                ],
            },
            {
                sdg: "SDG 12 — Responsible Consumption",
                color: "border-l-amber-600",
                points: [
                    "Improves recovery of misplaced ID cards, chargers, and calculators.",
                    "Reduces unnecessary replacement purchases and electronic waste.",
                    "Encourages sharing and reuse of study reference materials.",
                ],
            },
        ].map((card) => (<div key={card.sdg} className={`bg-white rounded-2xl p-6 border border-slate-200 border-l-4 ${card.color} shadow-xs`}>
              <div className="flex items-center gap-2 text-[#0f274a] font-bold text-base mb-3">
                <Globe className="w-4 h-4 text-teal-600"/>
                {card.sdg}
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                {card.points.map((pt) => (<li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
                    <span>{pt}</span>
                  </li>))}
              </ul>
            </div>))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f274a] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandLogo href="/" light/>
            <p className="text-xs text-slate-300 mt-3 max-w-md">
              Campusmate — An Integrated Student Campus Assistance Platform built for Sahyadri College of Engineering and Management (Adyar, Mangaluru). Local community project demonstration prototype.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-medium">
            <Link href="/login" className="hover:text-white">Sign In</Link>
            <Link href="/register" className="hover:text-white">Student Registration</Link>
            <Link href="/impact" className="hover:text-white">SDGs &amp; Impact</Link>
            <Link href="/login?demo=1" className="text-teal-300 hover:text-teal-200">
              Live Presentation Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>);
}
