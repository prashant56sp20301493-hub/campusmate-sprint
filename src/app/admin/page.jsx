import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/require-page-user";
import { hasActiveRole } from "@/lib/rbac-policy";
import { AdminClient } from "./AdminClient";
export default async function AdminPage() {
    const user = await requirePageUser();
    if (!hasActiveRole(user, ["ADMIN"])) {
        redirect("/dashboard");
    }
    return <AdminClient user={user}/>;
}
