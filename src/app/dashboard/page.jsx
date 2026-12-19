import { requirePageUser } from "@/lib/require-page-user";
import { DashboardClient } from "./DashboardClient";
export default async function DashboardPage() {
    const user = await requirePageUser();
    return <DashboardClient user={user}/>;
}
