"use client";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword, EmailAuthProvider, onIdTokenChanged, reauthenticateWithCredential, reload, sendEmailVerification, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signInWithPopup, signOut, updatePassword, updateProfile, } from "firebase/auth";
import { firebaseAuth, googleAuthProvider } from "@/lib/firebase";
import { createInitialMembership, createOrUpdateUserProfile, formatRtdbError, getUserProfileAndMembership, updateEditableUserProfile, } from "@/lib/rtdb-service";
import { validateEmailInput, validatePasswordInput, validateSahyadriStudentEmail, validateStudentEnrollmentMatch, validateUsn, } from "@/lib/validators";
import { resolveAuthoritativeMembership } from "@/lib/rbac-policy";
const AuthContext = createContext(undefined);
export function mapFirebaseAuthError(err) {
    const code = typeof err === "object" && err !== null && "code" in err
        ? String(err.code || "")
        : "";
    switch (code) {
        case "auth/invalid-email":
        case "auth/missing-email":
            return "Please enter a valid email address.";
        case "auth/user-disabled":
            return "This account has been disabled. Contact an administrator.";
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
        case "auth/invalid-login-credentials":
            return "Invalid email or password. Please check your credentials and try again.";
        case "auth/email-already-in-use":
            return "An account with this email address already exists. Please sign in instead.";
        case "auth/weak-password":
            return "Password is too weak. Use at least 8 characters with letters and numbers.";
        case "auth/too-many-requests":
            return "Too many unsuccessful attempts. Please wait a few minutes and try again.";
        case "auth/popup-closed-by-user":
            return "Google sign-in popup was closed before completion.";
        case "auth/cancelled-popup-request":
            return "Another Google sign-in prompt was already open. Please try again.";
        case "auth/popup-blocked":
            return "Your browser blocked the Google sign-in popup. Allow popups for localhost and retry.";
        case "auth/account-exists-with-different-credential":
            return "An account already exists with this email using a different sign-in method.";
        case "auth/operation-not-allowed":
            return "This sign-in method is not enabled in Firebase Authentication.";
        case "auth/unauthorized-domain":
            return "This domain is not authorized in Firebase Authentication settings.";
        case "auth/network-request-failed":
            return "Network error while contacting Firebase Authentication. Check your internet connection.";
        case "auth/requires-recent-login":
            return "For security, please sign out and sign back in before performing this action.";
        default:
            return "Authentication failed. Please try again.";
    }
}
async function syncServerSessionCookie(idToken) {
    try {
        if (!idToken) {
            await fetch("/api/auth/session", { method: "DELETE" });
            return null;
        }
        const res = await fetch("/api/auth/session", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ idToken }),
        });
        if (!res.ok)
            return null;
        const data = (await res.json());
        return data.user ?? null;
    }
    catch {
        return null;
    }
}
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [rtdbWarning, setRtdbWarning] = useState(null);
    const buildMergedProfile = useCallback((fbUser, rtdbUser, membership, serverInfo) => {
        const email = (rtdbUser?.email || fbUser.email || "").toLowerCase();
        const providerId = fbUser.providerData[0]?.providerId || "password";
        let role = "GUEST";
        let membershipStatus = "PENDING_ENROLLMENT";
        if (serverInfo?.role === "ADMIN" || serverInfo?.role === "FACULTY") {
            const resolved = resolveAuthoritativeMembership(serverInfo.role, serverInfo.membershipStatus || "STAFF", membership);
            role = resolved.role;
            membershipStatus = resolved.membershipStatus;
        }
        else if (membership) {
            const resolved = resolveAuthoritativeMembership(membership.role, membership.membershipStatus, null);
            role = resolved.role;
            membershipStatus = resolved.membershipStatus;
        }
        else if (serverInfo?.role === "STUDENT") {
            role = "STUDENT";
            membershipStatus = fbUser.emailVerified ? "VERIFIED_STUDENT" : "EMAIL_UNVERIFIED";
        }
        else if (email.endsWith("@sahyadri.edu.in") && providerId === "password") {
            role = "STUDENT";
            membershipStatus = fbUser.emailVerified ? "VERIFIED_STUDENT" : "EMAIL_UNVERIFIED";
        }
        const studentProfile = rtdbUser && rtdbUser.usn
            ? {
                usn: rtdbUser.usn,
                branch: rtdbUser.branch,
                admissionYear: rtdbUser.admissionYear,
                semester: rtdbUser.semester,
                studentType: rtdbUser.studentType,
                hostelBlock: rtdbUser.hostelBlock,
                bio: rtdbUser.bio,
            }
            : null;
        return {
            uid: fbUser.uid,
            email,
            fullName: rtdbUser?.fullName || fbUser.displayName || email.split("@")[0] || "Campusmate User",
            emailVerified: fbUser.emailVerified,
            signInProvider: providerId,
            role,
            membershipStatus,
            isDemo: Boolean(membership?.isDemo),
            linkedFacultyId: membership?.linkedFacultyId ?? null,
            notifyAnnouncements: rtdbUser?.notifyAnnouncements ?? true,
            notifyDeadlines: rtdbUser?.notifyDeadlines ?? true,
            notifyAssistance: rtdbUser?.notifyAssistance ?? true,
            notifyLostFound: rtdbUser?.notifyLostFound ?? true,
            hideContactDetails: rtdbUser?.hideContactDetails ?? true,
            createdAt: rtdbUser?.createdAt,
            studentProfile,
        };
    }, []);
    const hydrateUserFromRtdb = useCallback(async (fbUser, serverInfo) => {
        try {
            const { profile: rtdbUser, membership: initialMembership } = await getUserProfileAndMembership(fbUser.uid);
            let membership = initialMembership;
            // If a student just verified their real @sahyadri.edu.in email and has valid USN,
            // upgrade PENDING_ENROLLMENT -> VERIFIED_STUDENT (enforced by Firebase RTDB rules).
            const emailLower = (fbUser.email || "").toLowerCase();
            if (membership &&
                membership.role === "STUDENT" &&
                membership.membershipStatus === "PENDING_ENROLLMENT" &&
                fbUser.emailVerified &&
                emailLower.endsWith("@sahyadri.edu.in") &&
                validateUsn(membership.usn || rtdbUser?.usn || "").valid) {
                await createOrUpdateUserProfile(fbUser.uid, {
                    fullName: rtdbUser?.fullName || fbUser.displayName || "Student",
                    email: emailLower,
                    usn: (membership.usn || rtdbUser?.usn || "").toUpperCase(),
                    branch: rtdbUser?.branch || "CS",
                    admissionYear: rtdbUser?.admissionYear || new Date().getFullYear(),
                    semester: rtdbUser?.semester || 1,
                    studentType: rtdbUser?.studentType || "DAY_SCHOLAR",
                    hostelBlock: rtdbUser?.hostelBlock ?? null,
                    bio: rtdbUser?.bio ?? null,
                    notifyAnnouncements: rtdbUser?.notifyAnnouncements ?? true,
                    notifyDeadlines: rtdbUser?.notifyDeadlines ?? true,
                    notifyAssistance: rtdbUser?.notifyAssistance ?? true,
                    notifyLostFound: rtdbUser?.notifyLostFound ?? true,
                    hideContactDetails: rtdbUser?.hideContactDetails ?? true,
                }, rtdbUser?.createdAt);
                const { update, ref } = await import("firebase/database");
                const { firebaseDb } = await import("@/lib/firebase");
                await update(ref(firebaseDb, `memberships/${fbUser.uid}`), {
                    membershipStatus: "VERIFIED_STUDENT",
                    updatedAt: Date.now(),
                });
                membership = { ...membership, membershipStatus: "VERIFIED_STUDENT" };
            }
            setRtdbWarning(null);
            const merged = buildMergedProfile(fbUser, rtdbUser, membership, serverInfo);
            setProfile(merged);
            return merged;
        }
        catch (err) {
            setRtdbWarning(formatRtdbError(err));
            const fallback = buildMergedProfile(fbUser, null, null, serverInfo);
            setProfile(fallback);
            return fallback;
        }
    }, [buildMergedProfile]);
    useEffect(() => {
        const unsubscribe = onIdTokenChanged(firebaseAuth, async (fbUser) => {
            if (!fbUser) {
                await syncServerSessionCookie(null);
                setUser(null);
                setProfile(null);
                setRtdbWarning(null);
                setLoading(false);
                return;
            }
            try {
                const idToken = await fbUser.getIdToken();
                const serverUser = await syncServerSessionCookie(idToken);
                setUser(fbUser);
                await hydrateUserFromRtdb(fbUser, serverUser);
            }
            catch {
                setUser(fbUser);
                setProfile(buildMergedProfile(fbUser, null, null, null));
            }
            finally {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, [buildMergedProfile, hydrateUserFromRtdb]);
    const clearError = useCallback(() => setError(null), []);
    const registerWithEmail = useCallback(async (payload) => {
        setError(null);
        const fullName = payload.fullName.trim();
        if (fullName.length < 3) {
            const msg = "Full name must be at least 3 characters.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        const isDemoEnrollment = Boolean(payload.skipVerificationEmail);
        const rawEmail = payload.email.trim().toLowerCase();
        const emailCheck = isDemoEnrollment
            ? {
                valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail),
                normalized: rawEmail,
                reason: "Enter a valid controlled test email address.",
            }
            : validateSahyadriStudentEmail(payload.email);
        if (!emailCheck.valid) {
            const msg = emailCheck.reason || "Invalid college email address.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        const usnCheck = validateUsn(payload.usn);
        if (!usnCheck.valid) {
            const msg = usnCheck.reason || "Invalid USN.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        if (!Number.isInteger(payload.admissionYear) ||
            payload.admissionYear < 2018 ||
            payload.admissionYear > 2030) {
            const msg = "Please enter a valid admission year.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        if (!Number.isInteger(payload.semester) || payload.semester < 1 || payload.semester > 8) {
            const msg = "Current semester must be between 1 and 8.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        if (!isDemoEnrollment) {
            const enrollmentMatch = validateStudentEnrollmentMatch({
                email: emailCheck.normalized,
                usn: usnCheck.normalized,
                branch: payload.branch,
                admissionYear: payload.admissionYear,
            });
            if (!enrollmentMatch.valid) {
                const msg = enrollmentMatch.reason || "Institutional email does not match USN/branch.";
                setError(msg);
                return { ok: false, verificationSent: false, error: msg };
            }
        }
        const pwCheck = validatePasswordInput(payload.password, { minLength: 8, requireComplexity: true });
        if (!pwCheck.valid) {
            const msg = pwCheck.reason;
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        if (payload.password !== payload.confirmPassword) {
            const msg = "Passwords do not match.";
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
        try {
            await setPersistence(firebaseAuth, browserLocalPersistence);
            const cred = await createUserWithEmailAndPassword(firebaseAuth, emailCheck.normalized, payload.password);
            await updateProfile(cred.user, { displayName: fullName });
            let verificationSent = false;
            if (!payload.skipVerificationEmail) {
                try {
                    await sendEmailVerification(cred.user);
                    verificationSent = true;
                }
                catch {
                    verificationSent = false;
                }
            }
            try {
                await createOrUpdateUserProfile(cred.user.uid, {
                    fullName,
                    email: emailCheck.normalized,
                    usn: usnCheck.normalized,
                    branch: payload.branch.toUpperCase(),
                    admissionYear: payload.admissionYear,
                    semester: payload.semester,
                    studentType: payload.studentType,
                    hostelBlock: payload.studentType === "HOSTEL"
                        ? payload.hostelBlock?.trim() || "Campus Hostel"
                        : null,
                    bio: null,
                    notifyAnnouncements: true,
                    notifyDeadlines: true,
                    notifyAssistance: true,
                    notifyLostFound: true,
                    hideContactDetails: true,
                });
                await createInitialMembership({
                    uid: cred.user.uid,
                    email: emailCheck.normalized,
                    usn: usnCheck.normalized,
                    role: isDemoEnrollment ? "GUEST" : "STUDENT",
                    membershipStatus: "PENDING_ENROLLMENT",
                    isDemo: isDemoEnrollment,
                });
                setRtdbWarning(null);
            }
            catch (rtdbErr) {
                setRtdbWarning(formatRtdbError(rtdbErr));
            }
            const idToken = await cred.user.getIdToken(true);
            const serverUser = await syncServerSessionCookie(idToken);
            setUser(cred.user);
            await hydrateUserFromRtdb(cred.user, serverUser);
            return { ok: true, verificationSent };
        }
        catch (err) {
            const msg = mapFirebaseAuthError(err);
            setError(msg);
            return { ok: false, verificationSent: false, error: msg };
        }
    }, [hydrateUserFromRtdb]);
    const loginWithEmail = useCallback(async (email, password, rememberSession = true) => {
        setError(null);
        const emailCheck = validateEmailInput(email);
        if (!emailCheck.valid) {
            setError(emailCheck.reason);
            return { ok: false, error: emailCheck.reason };
        }
        if (!password) {
            const msg = "Password is required.";
            setError(msg);
            return { ok: false, error: msg };
        }
        try {
            await setPersistence(firebaseAuth, rememberSession ? browserLocalPersistence : browserSessionPersistence);
            const cred = await signInWithEmailAndPassword(firebaseAuth, emailCheck.normalized, password);
            const idToken = await cred.user.getIdToken(true);
            const serverUser = await syncServerSessionCookie(idToken);
            setUser(cred.user);
            const hydrated = await hydrateUserFromRtdb(cred.user, serverUser);
            return { ok: true, profile: hydrated };
        }
        catch (err) {
            const msg = mapFirebaseAuthError(err);
            setError(msg);
            return { ok: false, error: msg };
        }
    }, [hydrateUserFromRtdb]);
    const loginWithGoogle = useCallback(async () => {
        setError(null);
        try {
            await setPersistence(firebaseAuth, browserLocalPersistence);
            const cred = await signInWithPopup(firebaseAuth, googleAuthProvider);
            try {
                const existing = await getUserProfileAndMembership(cred.user.uid);
                if (!existing.profile) {
                    await createOrUpdateUserProfile(cred.user.uid, {
                        fullName: cred.user.displayName || cred.user.email?.split("@")[0] || "Google User",
                        email: (cred.user.email || "").toLowerCase(),
                        usn: "",
                        branch: "",
                        admissionYear: new Date().getFullYear(),
                        semester: 1,
                        studentType: "DAY_SCHOLAR",
                        hostelBlock: null,
                        bio: null,
                        notifyAnnouncements: true,
                        notifyDeadlines: true,
                        notifyAssistance: true,
                        notifyLostFound: true,
                        hideContactDetails: true,
                    });
                }
                if (!existing.membership) {
                    await createInitialMembership({
                        uid: cred.user.uid,
                        email: (cred.user.email || "").toLowerCase(),
                        usn: "",
                        role: "GUEST",
                        membershipStatus: "PENDING_ENROLLMENT",
                    });
                }
                setRtdbWarning(null);
            }
            catch (rtdbErr) {
                setRtdbWarning(formatRtdbError(rtdbErr));
            }
            const idToken = await cred.user.getIdToken(true);
            const serverUser = await syncServerSessionCookie(idToken);
            setUser(cred.user);
            const hydrated = await hydrateUserFromRtdb(cred.user, serverUser);
            return { ok: true, profile: hydrated };
        }
        catch (err) {
            const msg = mapFirebaseAuthError(err);
            setError(msg);
            return { ok: false, error: msg };
        }
    }, [hydrateUserFromRtdb]);
    const completeGoogleStudentEnrollment = useCallback(async (params) => {
        if (!firebaseAuth.currentUser) {
            return { ok: false, error: "Please sign in first." };
        }
        const signedInEmail = (firebaseAuth.currentUser.email || "").toLowerCase();
        const targetEmail = params.institutionalEmail.trim().toLowerCase();
        if (signedInEmail !== targetEmail) {
            return {
                ok: false,
                error: "Your Google account email must match your @sahyadri.edu.in college email to link student enrollment.",
            };
        }
        const matchCheck = validateStudentEnrollmentMatch({
            email: targetEmail,
            usn: params.usn,
            branch: params.branch,
            admissionYear: params.admissionYear,
        });
        if (!matchCheck.valid) {
            return { ok: false, error: matchCheck.reason };
        }
        try {
            const fbUser = firebaseAuth.currentUser;
            if (params.fullName.trim().length >= 3) {
                await updateProfile(fbUser, { displayName: params.fullName.trim() });
            }
            const existing = await getUserProfileAndMembership(fbUser.uid);
            await createOrUpdateUserProfile(fbUser.uid, {
                fullName: params.fullName.trim() || fbUser.displayName || "Student",
                email: targetEmail,
                usn: params.usn.trim().toUpperCase(),
                branch: params.branch.toUpperCase(),
                admissionYear: params.admissionYear,
                semester: params.semester,
                studentType: params.studentType,
                hostelBlock: params.studentType === "HOSTEL" ? params.hostelBlock?.trim() || "Campus Hostel" : null,
                bio: existing.profile?.bio ?? null,
                notifyAnnouncements: existing.profile?.notifyAnnouncements ?? true,
                notifyDeadlines: existing.profile?.notifyDeadlines ?? true,
                notifyAssistance: existing.profile?.notifyAssistance ?? true,
                notifyLostFound: existing.profile?.notifyLostFound ?? true,
                hideContactDetails: existing.profile?.hideContactDetails ?? true,
            }, existing.profile?.createdAt);
            if (!existing.membership) {
                await createInitialMembership({
                    uid: fbUser.uid,
                    email: targetEmail,
                    usn: params.usn.trim().toUpperCase(),
                    role: "STUDENT",
                    membershipStatus: fbUser.emailVerified ? "VERIFIED_STUDENT" : "PENDING_ENROLLMENT",
                });
            }
            else if (existing.membership.role === "GUEST" &&
                existing.membership.membershipStatus === "PENDING_ENROLLMENT" &&
                !existing.membership.isDemo &&
                fbUser.emailVerified &&
                targetEmail.endsWith("@sahyadri.edu.in")) {
                const { update, ref } = await import("firebase/database");
                const { firebaseDb } = await import("@/lib/firebase");
                await update(ref(firebaseDb, `memberships/${fbUser.uid}`), {
                    usn: params.usn.trim().toUpperCase(),
                    role: "STUDENT",
                    membershipStatus: "VERIFIED_STUDENT",
                    updatedAt: Date.now(),
                });
            }
            await hydrateUserFromRtdb(fbUser, null);
            return { ok: true };
        }
        catch (err) {
            return { ok: false, error: formatRtdbError(err) };
        }
    }, [hydrateUserFromRtdb]);
    const updateProfileSettings = useCallback(async (patch) => {
        if (!firebaseAuth.currentUser) {
            return { ok: false, error: "Not authenticated." };
        }
        try {
            await updateEditableUserProfile(firebaseAuth.currentUser.uid, patch);
            if (patch.fullName && patch.fullName.trim().length >= 2) {
                await updateProfile(firebaseAuth.currentUser, { displayName: patch.fullName.trim() });
            }
            await hydrateUserFromRtdb(firebaseAuth.currentUser, null);
            return { ok: true };
        }
        catch (err) {
            return { ok: false, error: formatRtdbError(err) };
        }
    }, [hydrateUserFromRtdb]);
    const logout = useCallback(async () => {
        setError(null);
        await signOut(firebaseAuth);
        await syncServerSessionCookie(null);
        setUser(null);
        setProfile(null);
        setRtdbWarning(null);
    }, []);
    const resetPassword = useCallback(async (email) => {
        setError(null);
        const emailCheck = validateEmailInput(email);
        if (!emailCheck.valid) {
            const msg = emailCheck.reason;
            setError(msg);
            return { ok: false, error: msg };
        }
        try {
            await sendPasswordResetEmail(firebaseAuth, emailCheck.normalized);
            return { ok: true };
        }
        catch (err) {
            // Avoid leaking whether an account exists for the requested email address.
            const code = typeof err === "object" && err !== null && "code" in err
                ? String(err.code || "")
                : "";
            if (code === "auth/user-not-found") {
                return { ok: true };
            }
            const msg = mapFirebaseAuthError(err);
            setError(msg);
            return { ok: false, error: msg };
        }
    }, []);
    const resendVerificationEmail = useCallback(async () => {
        if (!firebaseAuth.currentUser) {
            return { ok: false, error: "Sign in first to resend the verification email." };
        }
        try {
            await sendEmailVerification(firebaseAuth.currentUser);
            return { ok: true };
        }
        catch (err) {
            return { ok: false, error: mapFirebaseAuthError(err) };
        }
    }, []);
    const refreshAuthState = useCallback(async () => {
        if (!firebaseAuth.currentUser)
            return;
        await reload(firebaseAuth.currentUser);
        const idToken = await firebaseAuth.currentUser.getIdToken(true);
        const serverUser = await syncServerSessionCookie(idToken);
        setUser(firebaseAuth.currentUser);
        await hydrateUserFromRtdb(firebaseAuth.currentUser, serverUser);
    }, [hydrateUserFromRtdb]);
    const changePasswordWithReauth = useCallback(async (currentPassword, newPassword) => {
        const fbUser = firebaseAuth.currentUser;
        if (!fbUser || !fbUser.email) {
            return { ok: false, error: "Please sign in with an email/password account first." };
        }
        const usesPassword = fbUser.providerData.some((p) => p.providerId === "password");
        if (!usesPassword) {
            return {
                ok: false,
                error: "This account uses Google Sign-In. Manage your password directly in your Google Account.",
            };
        }
        if (!currentPassword || currentPassword.length < 6) {
            return { ok: false, error: "Enter your current password to reauthenticate." };
        }
        if (!newPassword || newPassword.length < 8) {
            return { ok: false, error: "New password must be at least 8 characters long." };
        }
        if (currentPassword === newPassword) {
            return { ok: false, error: "New password must be different from your current password." };
        }
        try {
            const cred = EmailAuthProvider.credential(fbUser.email, currentPassword);
            await reauthenticateWithCredential(fbUser, cred);
            await updatePassword(fbUser, newPassword);
            return { ok: true };
        }
        catch (err) {
            if (err?.code === "auth/wrong-password" || err?.code === "auth/invalid-credential") {
                return { ok: false, error: "Current password is incorrect." };
            }
            return { ok: false, error: mapFirebaseAuthError(err) };
        }
    }, []);
    const getIdToken = useCallback(async (forceRefresh = false) => {
        if (!firebaseAuth.currentUser)
            return null;
        return firebaseAuth.currentUser.getIdToken(forceRefresh);
    }, []);
    return (<AuthContext.Provider value={{
            user,
            profile,
            loading,
            error,
            rtdbWarning,
            clearError,
            registerWithEmail,
            loginWithEmail,
            loginWithGoogle,
            completeGoogleStudentEnrollment,
            updateProfileSettings,
            logout,
            resetPassword,
            resendVerificationEmail,
            refreshAuthState,
            changePasswordWithReauth,
            getIdToken,
        }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside an AuthProvider.");
    }
    return ctx;
}
