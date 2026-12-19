import { requirePageUser } from "@/lib/require-page-user";
import { FacultyPortalClient } from "./FacultyPortalClient";

export const dynamic = "force-dynamic";

export default async function FacultyPortalPage() {
  const user = await requirePageUser();
  return <FacultyPortalClient user={user} />;
}
