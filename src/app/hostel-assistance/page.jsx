import { requirePageUser } from "@/lib/require-page-user";
import { HostelAssistanceClient } from "./HostelAssistanceClient";
export default async function HostelAssistancePage() {
    const user = await requirePageUser();
    return <HostelAssistanceClient user={user}/>;
}
