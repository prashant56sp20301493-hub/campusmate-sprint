import { Suspense } from "react";
import { requirePageUser } from "@/lib/require-page-user";
import { FacultyClient } from "./FacultyClient";
export default async function FacultyPage() {
    const user = await requirePageUser();
    return (<Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading faculty directory...</div>}>
      <FacultyClient user={user}/>
    </Suspense>);
}
