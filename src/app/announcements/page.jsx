import { requirePageUser } from "@/lib/require-page-user";
import { AnnouncementsClient } from "./AnnouncementsClient";
export default async function AnnouncementsPage() {
    const user = await requirePageUser();
    return <AnnouncementsClient user={user}/>;
}
