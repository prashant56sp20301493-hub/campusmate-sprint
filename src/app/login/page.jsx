"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";

const LOGIN_CATEGORIES = [
  {
    key: "STUDENT",
    label: "Student",
    icon: GraduationCap,
    badge: "Institutional Enrollment",
    heading: "Student Portal Sign In",
    desc: "Access your dashboard, academic resources, corridor campus navigation, real-time faculty availability, reminders, Lost & Found, Hostel–Day Scholar Assistance, InPulse redirect, weather, and AI Campus Assistant.",
    placeholder: "name.branch24@sahyadri.edu.in",
    allowGoogle: true,
    allowRegister: true,
    securityNote:
      "Verified @sahyadri.edu.in students with a valid USN are automatically activated after email verification.",
  },
  {
    key: "FACULTY",
    label: "Faculty & Staff",
    icon: UserCheck,
    badge: "Staff Directory & Availability",
    heading: "Faculty & Staff Sign In",
    desc: "Manage your own profile, real-time availability status, consultation hours, office/cabin information, academic resources, and departmental announcements once linked by an Administrator.",
    placeholder: "faculty.name@sahyadri.edu.in",
    allowGoogle: true,
    allowRegister: false,
    securityNote:
      "Faculty accounts must be provisioned and linked to a directory record by an Administrator. Selecting this tab never grants staff permissions by itself.",
  },
  {
    key: "ADMIN",
    label: "Administrator",
    icon: Shield,
    badge: "Privileged Operations",
    heading: "Administrator Sign In",
    desc: "Manage user roles, faculty UID links, campus map imports, conflict reconciliation, content moderation, correction reports, and clearly labelled sample data seed/cleanup controls.",
    placeholder: "admin@campusmate.edu.in",
    allowGoogle: false,
    allowRegister: false,
    securityNote:
      "No public administrator registration is available. Access requires an existing Firebase Authentication account holding a server-verified ADMIN custom claim.",
  },
];

function getSafeRedirectTarget(rawNext) {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/dashboard";
  }
  return rawNext;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeRedirectTarget(searchParams.get("next"));
  const initialRoleParam = (searchParams.get("role") || "STUDENT").toUpperCase();
  const validInitial = LOGIN_CATEGORIES.some((c) => c.key === initialRoleParam)
    ? initialRoleParam
    : "STUDENT";

  const { user, profile, loading: authLoading, loginWithEmail, loginWithGoogle, resetPassword, logout } =
    useAuth();

  const [selectedCategory, setSelectedCategory] = useState(validInitial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [error, setError] = useState(null);
  const [infoMessage, setInfoMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const redirectedRef = React.useRef(false);
  const roleCheckInProgressRef = React.useRef(false);

  const activeCat =
    LOGIN_CATEGORIES.find((c) => c.key === selectedCategory) || LOGIN_CATEGORIES[0];

  useEffect(() => {
    if (
      !authLoading &&
      user &&
      profile &&
      !redirectedRef.current &&
      !roleCheckInProgressRef.current
    ) {
      // Selected tab is UI preference only; real RBAC comes strictly from Firebase claims/membership
      redirectedRef.current = true;
      router.replace(nextUrl);
    }
  }, [authLoading, user, profile, nextUrl, router]);

  async function validateRoleMatchAndRedirect(signedInProfile) {
    const actualRole = signedInProfile?.role || "STUDENT";
    if (selectedCategory === "ADMIN" && actualRole !== "ADMIN") {
      setError(
        "This account does not have Administrator privileges. You have been signed out for security. Please use the Student or Faculty & Staff tab if appropriate."
      );
      await logout();
      return;
    }
    if (selectedCategory === "FACULTY" && actualRole !== "FACULTY" && actualRole !== "ADMIN") {
      setError(
        "This account is registered as a Student, not Faculty & Staff. Selecting the Faculty tab does not grant staff permissions — please sign in under the Student tab."
      );
      await logout();
      return;
    }
    if (!redirectedRef.current) {
      redirectedRef.current = true;
      const target =
        actualRole === "ADMIN" && nextUrl === "/dashboard"
          ? "/admin"
          : actualRole === "FACULTY" && nextUrl === "/dashboard"
          ? "/faculty-portal"
          : nextUrl;
      router.replace(target);
    }
  }

  async function handleEmailLogin(e) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setInfoMessage(null);
    setBusy(true);
    roleCheckInProgressRef.current = true;
    try {
      const res = await loginWithEmail(email, password, rememberMe);
      if (!res.ok) {
        setError(res.error || "Sign in failed. Please check your email and password.");
        return;
      }
      await validateRoleMatchAndRedirect(res.profile || profile);
    } finally {
      roleCheckInProgressRef.current = false;
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    if (busy) return;
    setError(null);
    setInfoMessage(null);
    setBusy(true);
    roleCheckInProgressRef.current = true;
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        setError(res.error || "Google Sign-In failed.");
        return;
      }
      await validateRoleMatchAndRedirect(res.profile || profile);
    } finally {
      roleCheckInProgressRef.current = false;
      setBusy(false);
    }
  }

  async function handlePasswordReset(e) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setInfoMessage(null);
    setBusy(true);
    try {
      const targetEmail = (resetEmail || email).trim().toLowerCase();
      const res = await resetPassword(targetEmail);
      if (!res.ok) {
        setError(res.error || "Unable to send password reset email.");
        return;
      }
      setInfoMessage(
        "If an account exists for that email address, a password reset link has been sent. Please check your inbox and spam folder."
      );
      setForgotMode(false);
    } finally {
      setBusy(false);
    }
  }

  const ActiveIcon = activeCat.icon;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6fa]">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
        <BrandLogo href="/" />
        <Link
          href="/register"
          className="text-xs font-semibold text-[#0f274a] hover:text-teal-700 sm:text-sm"
        >
          New student? Register
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Firebase Role-Verified Sign In
          </span>
          <h1 className="mt-2.5 text-2xl font-bold text-[#0f274a] sm:text-3xl">
            Sign in to Campusmate
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose your portal category below. Permissions are always verified server-side.
          </p>
        </div>

        {/* Exact 3 Login Category Tabs */}
        <div
          role="tablist"
          aria-label="Login category"
          className="mx-auto mb-6 grid max-w-2xl grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
        >
          {LOGIN_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setError(null);
                  setInfoMessage(null);
                  setForgotMode(false);
                }}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center text-xs font-bold transition sm:flex-row sm:gap-2 sm:py-3 sm:text-sm ${
                  active
                    ? "bg-[#0f274a] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#0f274a]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="leading-tight">{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Sign In Form Card */}
          <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-[#0f274a]">
                <ActiveIcon className="h-3.5 w-3.5 text-teal-700" />
                {activeCat.badge}
              </span>
              <h2 className="mt-2 text-xl font-bold text-[#0f274a]">{activeCat.heading}</h2>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-medium text-teal-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>{infoMessage}</span>
              </div>
            )}

            {!forgotMode ? (
              <>
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/30">
                      <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={activeCat.placeholder}
                        className="w-full min-w-0 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setForgotMode(true);
                          setError(null);
                        }}
                        className="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/30">
                      <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full min-w-0 text-sm focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="flex cursor-pointer select-none items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span>Remember my session on this browser</span>
                  </label>

                  <button
                    type="submit"
                    disabled={busy || authLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f274a] py-3 text-sm font-semibold text-white transition hover:bg-[#17396b] disabled:opacity-60"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying credentials...
                      </>
                    ) : (
                      <>
                        Sign In as {activeCat.label}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                {activeCat.allowGoogle && (
                  <>
                    <div className="relative py-1">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200" />
                      </div>
                      <div className="relative flex justify-center text-[11px] uppercase">
                        <span className="bg-white px-2.5 font-semibold text-slate-400">or</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={busy || authLoading}
                      onClick={handleGoogleLogin}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                        />
                      </svg>
                      Continue with Google
                    </button>
                  </>
                )}
              </>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-[#0f274a]">Reset your password</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Enter your registered email address and Firebase Authentication will send a
                    password reset link.
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder={activeCat.placeholder}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 rounded-xl bg-[#0f274a] py-2.5 text-sm font-semibold text-white transition hover:bg-[#17396b] disabled:opacity-60"
                  >
                    {busy ? "Sending..." : "Send Reset Link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotMode(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}

            {activeCat.allowRegister ? (
              <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                New Sahyadri student?{" "}
                <Link href="/register" className="font-semibold text-teal-700 hover:underline">
                  Create verified student account
                </Link>
              </p>
            ) : (
              <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                Need access for this portal? Contact your Campusmate Administrator to provision
                your account securely.
              </p>
            )}
          </section>

          {/* Portal Information & Security Policy Panel */}
          <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0f274a] text-white">
                <ActiveIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0f274a]">{activeCat.label} Access</h2>
                <p className="text-xs text-slate-500">Sahyadri College of Engineering &amp; Management</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">{activeCat.desc}</p>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-950">
              <strong className="font-bold">Security Enforcement:</strong> {activeCat.securityNote}
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <p className="font-bold text-[#0f274a]">How Campusmate Roles Work:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>
                    <strong>Student:</strong> Register with your institutional email and USN.
                    Personal reminders, drafts, and private chats remain isolated by Firebase UID.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                  <span>
                    <strong>Faculty &amp; Staff:</strong> Update your own real-time availability
                    status (Available, In Class, In Laboratory, In Meeting, Busy, On Leave, Not
                    Available), consultation hours, and announcements.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f274a]" />
                  <span>
                    <strong>Administrator:</strong> Provisioned strictly through operator CLI
                    custom claims. Manages campus maps, conflict queue, moderation, and sample data.
                  </span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f6fa] p-6 text-sm text-[#0f274a]">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
