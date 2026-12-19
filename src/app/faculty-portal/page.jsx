import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/require-page-user";
import { hasActiveRole } from "@/lib/rbac-policy";
import { FacultyPortalClient } from "./FacultyPortalClient";

export const dynamic = "force-dynamic";

export default async function FacultyPortalPage() {
  const user = await requirePageUser();
  if (!hasActiveRole(user, ["FACULTY", "ADMIN"])) {
    redirect("/dashboard");
  }
  return <FacultyPortalClient user={user} />;
}
