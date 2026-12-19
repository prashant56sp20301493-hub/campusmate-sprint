import { requirePageUser } from "@/lib/require-page-user";
import { RemindersClient } from "./RemindersClient";
export default async function RemindersPage() {
    const user = await requirePageUser();
    return <RemindersClient user={user}/>;
}
