import { NextResponse } from "next/server";
import { isFirebaseConfigured } from "@/lib/firebase";
export async function GET() {
    const configured = isFirebaseConfigured();
    return NextResponse.json({
        ok: configured,
        backend: "firebase-rtdb",
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || null,
    }, { status: configured ? 200 : 500 });
}
