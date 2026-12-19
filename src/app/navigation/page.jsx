import { Suspense } from "react";
import { requirePageUser } from "@/lib/require-page-user";
import { NavigationClient } from "./NavigationClient";
export default async function NavigationPage() {
    const user = await requirePageUser();
    return (<Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading campus maps...</div>}>
      <NavigationClient user={user}/>
    </Suspense>);
}
