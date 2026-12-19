import Link from "next/link";
export function BrandLogo({ href = "/", compact = false, light = false, }) {
    return (<Link href={href} className="inline-flex items-center gap-2.5 group shrink-0">
      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0f274a] to-[#0d9488] flex items-center justify-center shadow-sm ring-1 ring-black/5">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-white">
          <path d="M12 3L3 8l9 5 9-5-9-5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
          <path d="M5 12v5c0 1.5 3.1 3 7 3s7-1.5 7-3v-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="19" cy="15" r="2" fill="#2dd4bf"/>
        </svg>
      </div>
      {!compact && (<div className="leading-tight">
          <span className={`block text-base font-bold tracking-tight ${light ? "text-white" : "text-[#0f274a]"}`}>
            Campus<span className={light ? "text-teal-300" : "text-teal-600"}>mate</span>
          </span>
          <span className={`block text-[10px] font-medium tracking-wide uppercase ${light ? "text-slate-300" : "text-slate-500"}`}>
            Sahyadri Campus Platform
          </span>
        </div>)}
    </Link>);
}
