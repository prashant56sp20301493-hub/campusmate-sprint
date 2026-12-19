import { NextResponse } from "next/server";
import { getVerifiedFirebaseUserFromRequest } from "@/lib/firebase-server";
export async function GET(req) {
    const fbUser = await getVerifiedFirebaseUserFromRequest(req);
    if (!fbUser) {
        return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({
        user: {
            id: fbUser.uid,
            email: fbUser.email,
            fullName: fbUser.name,
            role: fbUser.role,
            emailVerified: fbUser.emailVerified,
            membershipStatus: fbUser.membershipStatus,
            authProvider: "firebase",
        },
    });
}
