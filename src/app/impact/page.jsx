import Link from "next/link";
import { ArrowLeft, CheckCircle2, Globe, Recycle, Scale, BookOpenCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
export default function CommunityImpactPage() {
    return (<div className="min-h-screen bg-[#f4f6fa] text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo href="/"/>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f274a]">
              <ArrowLeft className="w-4 h-4"/>
              Back to Workspace
            </Link>
            <Link href="/login?demo=1" className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#0f274a] text-white hover:bg-[#173766]">
              Live Demo
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5"/>
            Community Project Impact &amp; UN SDGs
          </div>
          <h1 className="text-3xl font-extrabold text-[#0f274a]">
            How Campusmate Contributes to Sustainable Campus Communities
          </h1>
          <p className="text-slate-600 max-w-3xl leading-relaxed">
            Campusmate bridges everyday academic, informational, and logistical gaps at Sahyadri College of Engineering and Management. Rather than claiming unverified statistics, this platform is designed cleanly around three United Nations Sustainable Development Goals through concrete student-centered workflows.
          </p>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          <article className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <BookOpenCheck className="w-6 h-6"/>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                SDG 4
              </span>
              <h2 className="text-xl font-bold text-[#0f274a] mt-0.5">Quality Education</h2>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
            "Centralizes notes, previous-year papers, internal question papers, and lab manuals by branch and semester.",
            "Connects students directly with faculty members' verified departments and consultation hours.",
            "Encourages peer-assisted collaborative learning instead of relying on fragmented chat links.",
        ].map((item) => (<li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
                  <span>{item}</span>
                </li>))}
            </ul>
          </article>

          <article className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-pink-50 text-pink-700 flex items-center justify-center">
              <Scale className="w-6 h-6"/>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-pink-700">
                SDG 10
              </span>
              <h2 className="text-xl font-bold text-[#0f274a] mt-0.5">Reduced Inequalities</h2>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
            "Provides equal, transparent access to campus maps, rooms, and announcements for first-year students and visitors.",
            "Supports hostel residents who have limited off-campus mobility by pairing them with willing day scholars.",
            "Fosters cross-community cooperation with zero fees or delivery commissions.",
        ].map((item) => (<li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
                  <span>{item}</span>
                </li>))}
            </ul>
          </article>

          <article className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Recycle className="w-6 h-6"/>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                SDG 12
              </span>
              <h2 className="text-xl font-bold text-[#0f274a] mt-0.5">
                Responsible Consumption &amp; Production
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-600">
              {[
            "Helps recover misplaced ID cards, calculators, chargers, keys, and textbooks across campus.",
            "Reduces avoidable replacement purchases and duplicate printing of paper study materials.",
            "Promotes shared digital reference resources across batches.",
        ].map((item) => (<li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
                  <span>{item}</span>
                </li>))}
            </ul>
          </article>
        </section>
      </main>
    </div>);
}
