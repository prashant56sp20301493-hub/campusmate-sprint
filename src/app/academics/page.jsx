import { requirePageUser } from "@/lib/require-page-user";
import { getSafeInPulseUrl } from "@/lib/weather";
import { AcademicsClient } from "./AcademicsClient";
export default async function AcademicsPage() {
    const user = await requirePageUser();
    const inpulseUrl = getSafeInPulseUrl();
    return <AcademicsClient user={user} inpulseUrl={inpulseUrl}/>;
}
