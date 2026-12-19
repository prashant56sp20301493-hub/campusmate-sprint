import { requirePageUser } from "@/lib/require-page-user";
import { LostFoundClient } from "./LostFoundClient";
export default async function LostFoundPage() {
    const user = await requirePageUser();
    return <LostFoundClient user={user}/>;
}
