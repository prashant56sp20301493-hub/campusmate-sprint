"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, Loader2, MailCheck, RefreshCw, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
export function ProtectedRoute({ children, allowedRoles, }) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, profile, loading, rtdbWarning, resendVerificationEmail, refreshAuthState, logout } = useAuth();
    const [verifMessage, setVerifMessage] = useState(null);
    const [busyVerif, setBusyVerif] = useState(false);
    useEffect(() => {
        if (!loading && !user) {
            const target = pathname ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
            router.replace(target);
        }
    }, [loading, user, pathname, router]);
    if (loading) {
        return (<div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 px-8 py-7 shadow-xs flex items-center gap-3 text-sm font-medium text-[#0f274a]">
          <Loader2 className="w-5 h-5 text-teal-600 animate-spin"/>
          <span>Verifying Firebase session...</span>
        </div>
      </div>);
    }
    if (!user || !profile) {
        return null;
    }
    if (profile.membershipStatus === "SUSPENDED") {
        return (<div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-rose-200 p-7 shadow-xs space-y-4 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6"/>
          </div>
          <h1 className="text-xl font-bold text-[#0f274a]">Account Suspended</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your Campusmate account (<strong>{profile.email}</strong>) is currently suspended. Contact an authorized Administrator if you believe this is an error.
          </p>
          <button type="button" onClick={() => logout()} className="px-4 py-2.5 rounded-xl bg-[#0f274a] text-white text-sm font-semibold hover:bg-[#173869] transition">
            Sign Out
          </button>
        </div>
      </div>);
    }
    if (allowedRoles && !allowedRoles.includes(profile.role)) {
        return (<div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-7 shadow-xs space-y-4 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6"/>
          </div>
          <h1 className="text-xl font-bold text-[#0f274a]">Access Restricted</h1>
          <p className="text-sm text-slate-600">
            Your current role (<strong>{profile.role}</strong>) does not have permission to access this route. Privileged roles can only be assigned by authorized administrators.
          </p>
          <Link href="/dashboard" className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#0f274a] text-white text-sm font-semibold hover:bg-[#173869] transition">
            Return to Dashboard
          </Link>
        </div>
      </div>);
    }
    async function handleResend() {
        setBusyVerif(true);
        setVerifMessage(null);
        const res = await resendVerificationEmail();
        setVerifMessage(res.ok
            ? "Verification email sent. Check your inbox and click Refresh Status."
            : res.error || "Unable to send verification email.");
        setBusyVerif(false);
    }
    async function handleRefresh() {
        setBusyVerif(true);
        setVerifMessage(null);
        await refreshAuthState();
        setBusyVerif(false);
    }
    const showEmailUnverified = profile.signInProvider === "password" &&
        !profile.emailVerified &&
        profile.membershipStatus !== "DEMO_APPROVED";
    const isUnapprovedMembership = profile.role === "GUEST" ||
        profile.membershipStatus === "PENDING_ENROLLMENT" ||
        profile.membershipStatus === "SUSPENDED";
    const allowPendingOnProfileOnly = pathname === "/profile";
    if (isUnapprovedMembership && !allowPendingOnProfileOnly) {
        return (<div className="min-h-screen bg-[#f4f6fa] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-amber-200 p-7 shadow-xs space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <AlertCircle className="w-6 h-6"/>
          </div>
          <h1 className="text-xl font-bold text-[#0f274a]">
            {profile.membershipStatus === "SUSPENDED"
                ? "Account Suspended"
                : "Institutional Membership Verification Required"}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Signed in as <strong className="font-mono">{profile.email}</strong> (Role:{" "}
            <strong>{profile.role}</strong>, Status:{" "}
            <strong>{profile.membershipStatus}</strong>). Institutional campus data is locked until your{" "}
            <code>@sahyadri.edu.in</code> email is verified or an Administrator approves a controlled demonstration account.
          </p>
          {verifMessage && (<div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-2 text-xs text-teal-900">
              {verifMessage}
            </div>)}
          <div className="flex flex-wrap gap-2 pt-1">
            {showEmailUnverified && (<>
                <button type="button" disabled={busyVerif} onClick={handleResend} className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold">
                  Resend Verification Email
                </button>
                <button type="button" disabled={busyVerif} onClick={handleRefresh} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f274a] text-white text-xs font-semibold">
                  <RefreshCw className={`w-3.5 h-3.5 ${busyVerif ? "animate-spin" : ""}`}/>
                  Refresh Verification Status
                </button>
              </>)}
            <Link href="/profile" className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50">
              Open Profile
            </Link>
            <Link href="/register" className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
              Student Enrollment
            </Link>
            <button type="button" onClick={() => logout()} className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50">
              Sign Out
            </button>
          </div>
        </div>
      </div>);
    }
    return (<>
      {rtdbWarning && (<div className="bg-rose-50 border-b border-rose-200 px-4 py-2.5 text-xs text-rose-900">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0"/>
            <span>
              <strong>Firebase RTDB Notice:</strong> {rtdbWarning}
            </span>
          </div>
        </div>)}

      {showEmailUnverified && (<div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MailCheck className="w-4 h-4 text-amber-700 shrink-0"/>
              <span>
                <strong>Email verification pending:</strong> Please verify{" "}
                <span className="font-mono">{profile.email}</span> using the link sent to your inbox.
                {verifMessage && <span className="ml-2 font-semibold">{verifMessage}</span>}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" disabled={busyVerif} onClick={handleResend} className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 font-semibold transition">
                Resend Email
              </button>
              <button type="button" disabled={busyVerif} onClick={handleRefresh} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0f274a] text-white font-semibold hover:bg-[#173869] transition">
                <RefreshCw className={`w-3 h-3 ${busyVerif ? "animate-spin" : ""}`}/>
                Refresh Status
              </button>
            </div>
          </div>
        </div>)}

      {children}
    </>);
}
