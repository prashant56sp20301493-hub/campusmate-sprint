import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { extractBearerToken, FIREBASE_SESSION_COOKIE_NAME, getVerifiedFirebaseUserFromRequest, verifyFirebaseIdToken, } from "@/lib/firebase-server";
export async function GET(req) {
    const user = await getVerifiedFirebaseUserFromRequest(req);
    if (!user) {
        const optional = req.nextUrl.searchParams.get("optional") === "1";
        return NextResponse.json({ authenticated: false, user: null }, { status: optional ? 200 : 401 });
    }
    return NextResponse.json({ authenticated: true, user });
}
export async function POST(req) {
    let token = extractBearerToken(req);
    if (!token) {
        try {
            const body = (await req.json());
            if (typeof body.idToken === "string" && body.idToken.trim()) {
                token = body.idToken.trim();
            }
        }
        catch {
            // ignore empty JSON body
        }
    }
    if (!token) {
        return NextResponse.json({ error: "Firebase ID token is required." }, { status: 400 });
    }
    const user = await verifyFirebaseIdToken(token);
    if (!user) {
        return NextResponse.json({ error: "Invalid or expired Firebase ID token." }, { status: 401 });
    }
    const res = NextResponse.json({ authenticated: true, user });
    res.cookies.set(FIREBASE_SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production" || process.env.FORCE_SECURE_COOKIE === "true",
        maxAge: 60 * 60, // matches standard 1-hour Firebase ID token lifetime
    });
    // Ensure Firebase sessions cannot inherit any legacy PostgreSQL JWT cookie
    clearSessionCookie(res);
    return res;
}
export async function DELETE() {
    const res = NextResponse.json({ authenticated: false });
    res.cookies.set(FIREBASE_SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    clearSessionCookie(res);
    return res;
}
