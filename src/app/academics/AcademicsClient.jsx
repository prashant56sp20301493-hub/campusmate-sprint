"use client";
import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, ClipboardCheck, ExternalLink, GraduationCap, Lock, Megaphone, ShieldCheck, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
const INPULSE_HIGHLIGHTS = [
    {
        icon: ClipboardCheck,
        title: "Attendance Tracking",
        desc: "View official subject-wise attendance percentages, shortages, and session logs directly in InPulse.",
    },
    {
        icon: GraduationCap,
        title: "Internal & Semester Results",
        desc: "Check IA marks, grade points, and academic performance updates published by the institution.",
    },
    {
        icon: CheckCircle2,
        title: "Direct Official Sign-In",
        desc: "Authenticate only on InPulse's own HTTPS portal. Campusmate never intercepts or stores your login.",
    },
];
export function AcademicsClient({ user, inpulseUrl, }) {
    return (<AppShell user={user} title="My Academics — Results & Attendance" subtitle="Official redirect to the InPulse academic portal without collecting credentials or duplicating student records.">
      <div className="space-y-6">
        {/* Hero Portal Redirect Card */}
        <section className="bg-gradient-to-br from-[#0f274a] via-[#14376a] to-[#0f4c5c] text-white rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-teal-200 text-xs font-semibold">
              <GraduationCap className="w-3.5 h-3.5"/>
              Official External Portal
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Academic Results &amp; Attendance via InPulse
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Access your official attendance percentages, internal assessment scores, and semester
              results securely on the institutional InPulse portal. Clicking the button below opens
              InPulse in a new browser tab.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href={inpulseUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#091a34] font-bold text-sm transition shadow-sm">
                Open InPulse Portal
                <ExternalLink className="w-4 h-4"/>
              </a>
              <span className="text-xs text-slate-300 font-mono break-all">{inpulseUrl}</span>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="grid md:grid-cols-3 gap-4">
          {INPULSE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (<div key={item.title} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-2.5">
                <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Icon className="w-5 h-5"/>
                </div>
                <h3 className="text-sm font-bold text-[#0f274a]">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>);
        })}
        </section>

        {/* Privacy & Security Notice */}
        <section className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row gap-4 items-start">
          <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6"/>
          </div>
          <div className="space-y-1.5 text-sm text-emerald-950">
            <h3 className="font-bold flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-emerald-700"/>
              Credential &amp; Data Privacy Boundary
            </h3>
            <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
              Campusmate <strong>never</strong> collects, stores, or proxies your InPulse username,
              password, or session tokens. It does not scrape, duplicate, or mirror official student
              grades or attendance databases into Firebase.
            </p>
          </div>
        </section>

        {/* Related Campusmate Tools */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-[#0f274a]">
            Continue in Campusmate Academic Workspace
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
            {
                href: "/resources",
                icon: BookOpen,
                label: "Academic Resources",
                desc: "Branch- & semester-filtered notes and lab manuals.",
            },
            {
                href: "/reminders",
                icon: CalendarClock,
                label: "Deadline Reminders",
                desc: "Personal exam and record submission planner.",
            },
            {
                href: "/announcements",
                icon: Megaphone,
                label: "Announcements",
                desc: "Department notices and exam timetable updates.",
            },
        ].map((link) => {
            const Icon = link.icon;
            return (<Link key={link.href} href={link.href} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-teal-400 hover:shadow-xs transition flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#0f274a]">
                      <Icon className="w-4 h-4 text-teal-600 shrink-0"/>
                      <span className="truncate">{link.label}</span>
                    </div>
                    <p className="text-xs text-slate-600">{link.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/>
                </Link>);
        })}
          </div>
        </section>
      </div>
    </AppShell>);
}
