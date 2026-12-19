import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { FIREBASE_SESSION_COOKIE_NAME } from "@/lib/firebase-server";
export async function POST() {
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res);
    res.cookies.set(FIREBASE_SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    return res;
}
