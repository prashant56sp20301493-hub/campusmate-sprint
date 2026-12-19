import { createRemoteJWKSet, decodeJwt, jwtVerify } from "jose";
import { cookies } from "next/headers";
export const FIREBASE_SESSION_COOKIE_NAME = "cm_firebase_token";
const FIREBASE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
function getFirebaseProjectId() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
    if (!projectId) {
        throw new Error("NEXT_PUBLIC_FIREBASE_PROJECT_ID is not configured.");
    }
    return projectId;
}
function deriveVerifiedRole(claims, email, emailVerified, signInProvider) {
    // Only trust signed Firebase custom claims set via Firebase Admin SDK; never trust client body/headers.
    const customRole = claims.role;
    if (customRole === "ADMIN" || customRole === "FACULTY") {
        return { role: customRole, membershipStatus: "STAFF" };
    }
    if (customRole === "STUDENT") {
        return {
            role: "STUDENT",
            membershipStatus: emailVerified ? "VERIFIED_STUDENT" : "EMAIL_UNVERIFIED",
        };
    }
    // Email/password signups validate @sahyadri.edu.in + USN during enrollment; arbitrary Google accounts
    // must NOT automatically receive college membership or privileged roles.
    const isSahyadriEmail = email.toLowerCase().endsWith("@sahyadri.edu.in");
    if (signInProvider === "password" && isSahyadriEmail) {
        return {
            role: "STUDENT",
            membershipStatus: emailVerified ? "VERIFIED_STUDENT" : "EMAIL_UNVERIFIED",
        };
    }
    return {
        role: "GUEST",
        membershipStatus: "PENDING_ENROLLMENT",
    };
}
async function verifyEmulatorIdToken(idToken, projectId) {
    const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST?.trim();
    if (!emulatorHost)
        return null;
    const lookupRes = await fetch(`http://${emulatorHost}/identitytoolkit.googleapis.com/v1/accounts:lookup?key=fake-emulator-key`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
    });
    if (!lookupRes.ok)
        return null;
    const decoded = decodeJwt(idToken);
    if (decoded.aud !== projectId)
        return null;
    return decoded;
}
export async function verifyFirebaseIdToken(idToken) {
    if (!idToken || idToken.split(".").length !== 3) {
        return null;
    }
    try {
        const projectId = getFirebaseProjectId();
        const allowEmulator = process.env.NODE_ENV !== "production" && Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
        const payload = allowEmulator
            ? await verifyEmulatorIdToken(idToken, projectId)
            : (await jwtVerify(idToken, FIREBASE_JWKS, {
                issuer: `https://securetoken.google.com/${projectId}`,
                audience: projectId,
            })).payload;
        if (!payload)
            return null;
        const uid = typeof payload.sub === "string" ? payload.sub : "";
        if (!uid)
            return null;
        const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
        const emailVerified = Boolean(payload.email_verified);
        const name = typeof payload.name === "string" && payload.name.trim()
            ? payload.name.trim()
            : email.split("@")[0] || "Campusmate User";
        const picture = typeof payload.picture === "string" ? payload.picture : null;
        const firebaseClaim = payload.firebase && typeof payload.firebase === "object"
            ? payload.firebase
            : {};
        const signInProvider = typeof firebaseClaim.sign_in_provider === "string"
            ? firebaseClaim.sign_in_provider
            : "unknown";
        const { role: tokenRole, membershipStatus: tokenStatus } = deriveVerifiedRole(payload, email, emailVerified, signInProvider);
        let role = tokenRole;
        let membershipStatus = tokenStatus;
        // Also inspect authoritative RTDB memberships/{uid} using the user's own verified ID token
        // (enforced by database.rules.json; users cannot modify their own role after creation).
        const dbEmulatorHost = process.env.NODE_ENV !== "production"
            ? process.env.FIREBASE_DATABASE_EMULATOR_HOST?.trim()
            : undefined;
        const dbUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.replace(/\/$/, "");
        let membershipEndpoint = null;
        if (dbEmulatorHost && dbUrl) {
            const ns = new URL(dbUrl).hostname.split(".")[0] || `${projectId}-default-rtdb`;
            membershipEndpoint = `http://${dbEmulatorHost}/memberships/${encodeURIComponent(uid)}.json?ns=${encodeURIComponent(ns)}&auth=${encodeURIComponent(idToken)}`;
        }
        else if (dbUrl) {
            membershipEndpoint = `${dbUrl}/memberships/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(idToken)}`;
        }
        if (membershipEndpoint && (role === "STUDENT" || role === "GUEST")) {
            try {
                const resp = await fetch(membershipEndpoint, {
                    cache: "no-store",
                    signal: AbortSignal.timeout(2500),
                });
                if (resp.ok) {
                    const mem = (await resp.json());
                    if (mem &&
                        (mem.role === "ADMIN" || mem.role === "FACULTY" || mem.role === "STUDENT" || mem.role === "GUEST")) {
                        role = mem.role;
                        if (mem.membershipStatus === "VERIFIED_STUDENT" || mem.membershipStatus === "DEMO_APPROVED") {
                            membershipStatus = "VERIFIED_STUDENT";
                        }
                        else if (mem.membershipStatus === "STAFF") {
                            membershipStatus = "STAFF";
                        }
                        else if (mem.membershipStatus === "PENDING_ENROLLMENT") {
                            membershipStatus = "PENDING_ENROLLMENT";
                        }
                    }
                }
            }
            catch {
                // Non-fatal if RTDB is locked or unreachable; keep verified token-derived role
            }
        }
        return {
            uid,
            email,
            emailVerified,
            name,
            picture,
            signInProvider,
            role,
            membershipStatus,
        };
    }
    catch {
        return null;
    }
}
export function extractBearerToken(req) {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }
    const token = authHeader.slice(7).trim();
    return token || null;
}
export async function getVerifiedFirebaseUserFromRequest(req) {
    const bearer = extractBearerToken(req);
    if (bearer) {
        return verifyFirebaseIdToken(bearer);
    }
    const cookieToken = req.cookies.get(FIREBASE_SESSION_COOKIE_NAME)?.value;
    if (cookieToken) {
        return verifyFirebaseIdToken(cookieToken);
    }
    return null;
}
export async function getVerifiedFirebaseUserFromCookies() {
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(FIREBASE_SESSION_COOKIE_NAME)?.value;
    if (!cookieToken)
        return null;
    return verifyFirebaseIdToken(cookieToken);
}
