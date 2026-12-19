"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Info, Loader2, MailCheck, RefreshCw, } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { SAHYADRI_BRANCHES } from "@/lib/validators";
export default function RegisterPage() {
    const router = useRouter();
    const { user, profile, registerWithEmail, loginWithGoogle, completeGoogleStudentEnrollment, resendVerificationEmail, refreshAuthState, } = useAuth();
    const [form, setForm] = useState({
        fullName: "",
        usn: "",
        email: "",
        branch: "CS",
        admissionYear: "2024",
        semester: "3",
        studentType: "HOSTEL",
        hostelBlock: "",
        password: "",
        confirmPassword: "",
        skipVerificationEmail: false,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const [registeredPendingVerify, setRegisteredPendingVerify] = useState(false);
    const [loading, setLoading] = useState(false);
    const isPendingGoogleUser = Boolean(user && profile && profile.membershipStatus === "PENDING_ENROLLMENT");
    async function handleSubmit(e) {
        e.preventDefault();
        if (loading)
            return;
        setError(null);
        setSuccessMsg(null);
        setLoading(true);
        try {
            if (isPendingGoogleUser) {
                const res = await completeGoogleStudentEnrollment({
                    fullName: form.fullName || profile?.fullName || "",
                    institutionalEmail: form.email,
                    usn: form.usn,
                    branch: form.branch,
                    admissionYear: Number(form.admissionYear),
                    semester: Number(form.semester),
                    studentType: form.studentType,
                    hostelBlock: form.hostelBlock,
                });
                if (!res.ok) {
                    setError(res.error || "Unable to complete student enrollment.");
                    return;
                }
                router.push("/dashboard");
                return;
            }
            const res = await registerWithEmail({
                fullName: form.fullName,
                usn: form.usn,
                email: form.email,
                branch: form.branch,
                admissionYear: Number(form.admissionYear),
                semester: Number(form.semester),
                studentType: form.studentType,
                hostelBlock: form.hostelBlock,
                password: form.password,
                confirmPassword: form.confirmPassword,
                skipVerificationEmail: form.skipVerificationEmail,
            });
            if (!res.ok) {
                setError(res.error || "Registration failed.");
                return;
            }
            if (form.skipVerificationEmail) {
                router.push("/dashboard");
                return;
            }
            setRegisteredPendingVerify(true);
            setSuccessMsg(res.verificationSent
                ? `Account created! A verification email has been sent to ${form.email.trim().toLowerCase()}. Please verify your email before continuing.`
                : "Account created in Firebase Authentication. Use the button below to resend your verification email.");
        }
        finally {
            setLoading(false);
        }
    }
    async function handleGoogleContinue() {
        if (loading)
            return;
        setError(null);
        setSuccessMsg(null);
        setLoading(true);
        try {
            const res = await loginWithGoogle();
            if (!res.ok) {
                setError(res.error || "Google Sign-In failed.");
                return;
            }
            setSuccessMsg("Signed in with Google. To receive Sahyadri student membership, complete your @sahyadri.edu.in email and USN enrollment below (arbitrary Google accounts receive GUEST access only).");
        }
        finally {
            setLoading(false);
        }
    }
    async function handleResend() {
        setLoading(true);
        const res = await resendVerificationEmail();
        setSuccessMsg(res.ok
            ? "Verification email re-sent. Check your inbox and click Refresh Verification."
            : res.error || "Could not resend verification email.");
        setLoading(false);
    }
    async function handleCheckVerified() {
        setLoading(true);
        await refreshAuthState();
        setLoading(false);
        router.push("/dashboard");
        router.refresh();
    }
    return (<div className="min-h-screen bg-[#f4f6fa] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <BrandLogo href="/"/>
        <Link href="/login" className="text-sm font-semibold text-[#0f274a] hover:text-teal-700">
          Already registered? Sign In
        </Link>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0f274a]">Student Registration</h1>
            <p className="text-sm text-slate-600 mt-1">
              Create your Campusmate account with Firebase Authentication using your Sahyadri student email and matching USN.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
            <Info className="w-4 h-4 text-[#0f274a] shrink-0 mt-0.5"/>
            <div>
              <strong>Institutional Enrollment Validation:</strong> Email{" "}
              <code className="text-[#0f274a] font-semibold">
                name.branchYY@sahyadri.edu.in
              </code>{" "}
              (e.g. <code>ananya.cs24@sahyadri.edu.in</code>) must match your USN (e.g.{" "}
              <code>4SF24CS042</code>), branch, and admission year. Standard registration always assigns{" "}
              <strong>STUDENT</strong> role only.
            </div>
          </div>

          {error && (<div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2 text-xs font-medium text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5"/>
              <span>{error}</span>
            </div>)}

          {successMsg && (<div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 flex items-start gap-2 text-xs font-medium text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5"/>
              <span>{successMsg}</span>
            </div>)}

          {registeredPendingVerify ? (<div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-4">
              <div className="flex items-start gap-3">
                <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"/>
                <div className="text-xs text-amber-900 space-y-1">
                  <div className="font-bold text-sm">Verify your email address</div>
                  <p>
                    Click the verification link sent by Firebase to{" "}
                    <span className="font-mono font-semibold">{user?.email || form.email}</span>.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={loading} onClick={handleCheckVerified} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0f274a] text-white text-xs font-semibold hover:bg-[#173869] transition">
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}/>
                  Continue to Dashboard
                </button>
                <button type="button" disabled={loading} onClick={handleResend} className="px-4 py-2.5 rounded-xl border border-amber-300 bg-white text-amber-900 text-xs font-semibold hover:bg-amber-100 transition">
                  Resend Verification Email
                </button>
              </div>
            </div>) : (<>
              {!isPendingGoogleUser && (<>
                  <button type="button" disabled={loading} onClick={handleGoogleContinue} className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2.5 transition disabled:opacity-60">
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.82z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"/>
                      <path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"/>
                      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"/>
                    </svg>
                    Continue with Google
                  </button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200"/>
                    </div>
                    <div className="relative flex justify-center text-[11px] uppercase">
                      <span className="bg-white px-2.5 text-slate-400 font-semibold">
                        Or register with college email &amp; password
                      </span>
                    </div>
                  </div>
                </>)}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Ananya Rao" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">USN</label>
                    <input type="text" required value={form.usn} onChange={(e) => setForm({ ...form, usn: e.target.value.toUpperCase() })} placeholder="e.g. 4SF24CS042" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College Email Address
                  </label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ananya.cs24@sahyadri.edu.in" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
                    <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30">
                      {SAHYADRI_BRANCHES.map((b) => (<option key={b.code} value={b.code}>
                          {b.code} — {b.name}
                        </option>))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Admission Year
                    </label>
                    <input type="number" min={2018} max={2030} required value={form.admissionYear} onChange={(e) => setForm({ ...form, admissionYear: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Current Semester
                    </label>
                    <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (<option key={s} value={s}>
                          Semester {s}
                        </option>))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Student Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                { value: "HOSTEL", label: "Hostel Student" },
                { value: "DAY_SCHOLAR", label: "Day Scholar" },
            ].map((opt) => (<button key={opt.value} type="button" onClick={() => setForm({ ...form, studentType: opt.value })} className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${form.studentType === opt.value
                    ? "bg-[#0f274a] text-white border-[#0f274a]"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}>
                          {opt.label}
                        </button>))}
                    </div>
                  </div>

                  {form.studentType === "HOSTEL" && (<div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Hostel Block (Optional)
                      </label>
                      <input type="text" value={form.hostelBlock} onChange={(e) => setForm({ ...form, hostelBlock: e.target.value })} placeholder="e.g. Boys Hostel Block A" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                    </div>)}
                </div>

                {!isPendingGoogleUser && (<>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                        <div className="relative">
                          <input type={showPassword ? "text" : "password"} required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                          <button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                            {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Confirm Password
                        </label>
                        <input type={showPassword ? "text" : "password"} required minLength={8} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Re-enter password" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 cursor-pointer">
                      <input type="checkbox" checked={form.skipVerificationEmail} onChange={(e) => setForm({ ...form, skipVerificationEmail: e.target.checked })} className="mt-0.5 rounded border-slate-300 text-teal-600"/>
                      <span>
                        <strong>Controlled Demo Test Account:</strong> Skip sending verification emails when registering a controlled synthetic test address. Requires Admin approval in <code>/admin</code> before institutional verification.
                      </span>
                    </label>
                  </>)}

                <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-[#0f274a] hover:bg-[#163868] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60">
                  {loading ? (<>
                      <Loader2 className="w-4 h-4 animate-spin"/>
                      {isPendingGoogleUser ? "Verifying Enrollment..." : "Creating Account..."}
                    </>) : (<>
                      {isPendingGoogleUser ? "Complete Student Verification" : "Create Student Account"}
                      <ArrowRight className="w-4 h-4"/>
                    </>)}
                </button>
              </form>
            </>)}
        </div>
      </main>
    </div>);
}
