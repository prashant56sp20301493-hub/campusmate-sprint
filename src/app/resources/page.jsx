import { requirePageUser } from "@/lib/require-page-user";
import { ResourcesClient } from "./ResourcesClient";
export default async function ResourcesPage() {
    const user = await requirePageUser();
    return <ResourcesClient user={user}/>;
}
