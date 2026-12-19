import { requirePageUser } from "@/lib/require-page-user";
import { ProfileClient } from "./ProfileClient";
export default async function ProfilePage() {
    const user = await requirePageUser();
    return <ProfileClient user={user}/>;
}
