import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/require-page-user";
import { AdminClient } from "./AdminClient";
export default async function AdminPage() {
    const user = await requirePageUser();
    if (user.role !== "ADMIN") {
        redirect("/dashboard");
    }
    return <AdminClient user={user}/>;
}
