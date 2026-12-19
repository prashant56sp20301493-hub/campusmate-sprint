import { redirect } from "next/navigation";
import { getVerifiedFirebaseUserFromCookies } from "@/lib/firebase-server";
export async function requirePageUser() {
    const fbUser = await getVerifiedFirebaseUserFromCookies();
    if (!fbUser) {
        redirect("/login");
    }
    return {
        id: fbUser.uid,
        email: fbUser.email,
        fullName: fbUser.name,
        role: fbUser.role,
        isDemo: false,
        authProvider: "firebase",
        emailVerified: fbUser.emailVerified,
        membershipStatus: fbUser.membershipStatus,
        studentProfile: null,
        facultyProfile: null,
    };
}
