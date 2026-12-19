import { requirePageUser } from "@/lib/require-page-user";
import { NotificationsClient } from "./NotificationsClient";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await requirePageUser();
  return <NotificationsClient user={user} />;
}
