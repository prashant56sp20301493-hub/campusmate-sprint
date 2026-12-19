import { requirePageUser } from "@/lib/require-page-user";
import { AssistantClient } from "./AssistantClient";
export default async function AssistantPage() {
    const user = await requirePageUser();
    return <AssistantClient user={user}/>;
}
