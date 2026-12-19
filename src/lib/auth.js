import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { FIREBASE_SESSION_COOKIE_NAME, verifyFirebaseIdToken, } from "@/lib/firebase-server";
import { hasActiveRole } from "@/lib/rbac-policy";
const LEGACY_SESSION_COOKIE_NAME = "cc_session";
export function clearSessionCookie(res) {
    res.cookies.set(LEGACY_SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}
async function getFirebaseTokenFromContext() {
    const headerStore = await headers();
    const authHeader = headerStore.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        if (token)
            return token;
    }
    const cookieStore = await cookies();
    return cookieStore.get(FIREBASE_SESSION_COOKIE_NAME)?.value || null;
}
export async function requireFirebaseApiUser() {
    const token = await getFirebaseTokenFromContext();
    if (!token) {
        return {
            error: NextResponse.json({ error: "Authentication required. Please log in." }, { status: 401 }),
            firebaseUser: null,
        };
    }
    const firebaseUser = await verifyFirebaseIdToken(token);
    if (!firebaseUser) {
        return {
            error: NextResponse.json({ error: "Invalid or expired Firebase ID token." }, { status: 401 }),
            firebaseUser: null,
        };
    }
    return { error: null, firebaseUser };
}
export async function requireFirebaseApiRoles(roles) {
    const { error, firebaseUser } = await requireFirebaseApiUser();
    if (error || !firebaseUser)
        return { error: error, firebaseUser: null };
    if (!hasActiveRole(firebaseUser, roles)) {
        return {
            error: NextResponse.json({ error: "Insufficient permissions for this action." }, { status: 403 }),
            firebaseUser: null,
        };
    }
    return { error: null, firebaseUser };
}
