import { REAL_BUILDINGS, REAL_CAMPUS_CONFLICTS, REAL_DEPARTMENTS, REAL_FACULTY, REAL_FLOORS, REAL_LABS, REAL_NAV_EDGES, REAL_NAV_NODES, REAL_ROOMS, } from "./real-campus-data.js";
import { computeShortestIndoorRoute, formatRouteForAssistant } from "./navigation-graph.js";
import { createSyntheticDemoDataset } from "./synthetic-campus-data.js";
import { getSafeInPulseUrl } from "./weather.js";
export const ALLOWED_SOURCE_ROUTES = new Map([
    ["/dashboard", { label: "Student Dashboard", href: "/dashboard" }],
    ["/academics", { label: "My Academics (InPulse)", href: "/academics" }],
    ["/resources", { label: "Academic Resources", href: "/resources" }],
    ["/announcements", { label: "Announcements", href: "/announcements" }],
    ["/reminders", { label: "Deadline Reminders", href: "/reminders" }],
    ["/lost-found", { label: "Lost & Found Board", href: "/lost-found" }],
    ["/navigation", { label: "Campus & Lab Finder", href: "/navigation" }],
    ["/faculty", { label: "Faculty Directory", href: "/faculty" }],
    ["/hostel-assistance", { label: "Hostel Assistance", href: "/hostel-assistance" }],
    ["/impact", { label: "Community & SDGs", href: "/impact" }],
    ["/profile", { label: "Profile & Settings", href: "/profile" }],
    ["/assistant", { label: "Campusmate AI", href: "/assistant" }],
]);
export function sanitizeAssistantSources(rawSources) {
    if (!Array.isArray(rawSources))
        return [];
    const inpulseUrl = getSafeInPulseUrl();
    const seen = new Set();
    const verified = [];
    for (const item of rawSources) {
        const hrefRaw = typeof item?.href === "string" ? item.href.trim() : "";
        if (!hrefRaw)
            continue;
        if (hrefRaw === inpulseUrl || hrefRaw === "https://app.inpulse.education/signin") {
            if (!seen.has(inpulseUrl)) {
                seen.add(inpulseUrl);
                verified.push({
                    label: typeof item?.label === "string" && item.label.trim()
                        ? item.label.trim().slice(0, 60)
                        : "Open InPulse Portal",
                    href: inpulseUrl,
                    external: true,
                });
            }
            continue;
        }
        if (!hrefRaw.startsWith("/"))
            continue;
        const [basePath, queryString] = hrefRaw.split("?", 2);
        const allowed = ALLOWED_SOURCE_ROUTES.get(basePath);
        if (!allowed)
            continue;
        let safeHref = allowed.href;
        if (queryString && (basePath === "/navigation" || basePath === "/faculty" || basePath === "/resources")) {
            const sp = new URLSearchParams(queryString);
            const room = sp.get("room")?.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20);
            const tab = sp.get("tab")?.replace(/[^A-Z]/g, "").slice(0, 10);
            const q = sp.get("q")?.replace(/[<>]/g, "").trim().slice(0, 50);
            const cleanParams = new URLSearchParams();
            if (room && basePath === "/navigation")
                cleanParams.set("room", room);
            else if (tab && basePath === "/navigation" && (tab === "LABS" || tab === "MASTER" || tab === "FLOOR")) {
                cleanParams.set("tab", tab);
            }
            else if (q)
                cleanParams.set("q", q);
            const qs = cleanParams.toString();
            if (qs)
                safeHref = `${allowed.href}?${qs}`;
        }
        if (seen.has(safeHref))
            continue;
        seen.add(safeHref);
        verified.push({
            label: typeof item?.label === "string" && item.label.trim()
                ? item.label.trim().slice(0, 60)
                : allowed.label,
            href: safeHref,
            external: false,
        });
        if (verified.length >= 4)
            break;
    }
    return verified;
}
export function sanitizeUserTextForExternalModel(input) {
    let text = input;
    const redacted = new Set();
    if (/\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{16,}|ghp_[0-9A-Za-z]{20,})\b/.test(text)) {
        text = text.replace(/\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{16,}|ghp_[0-9A-Za-z]{20,})\b/g, "[REDACTED_SECRET]");
        redacted.add("API key/token");
    }
    if (/Bearer\s+[A-Za-z0-9\-._~+/]+=*/i.test(text)) {
        text = text.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED_TOKEN]");
        redacted.add("auth token");
    }
    if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(text)) {
        text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]");
        redacted.add("email address");
    }
    if (/\b[1-9][A-Z]{2}\d{2}[A-Z]{2,3}\d{3}\b/i.test(text)) {
        text = text.replace(/\b[1-9][A-Z]{2}\d{2}[A-Z]{2,3}\d{3}\b/gi, "[REDACTED_USN]");
        redacted.add("USN");
    }
    if (/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(text)) {
        text = text.replace(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, "[REDACTED_PHONE]");
        redacted.add("phone number");
    }
    if (/\b(?:password|passwd|pwd)\s*[:=]\s*\S+/i.test(text)) {
        text = text.replace(/\b(password|passwd|pwd)\s*[:=]\s*\S+/gi, "$1: [REDACTED]");
        redacted.add("password");
    }
    return { text, redactedTypes: Array.from(redacted) };
}
async function getSafePublicWeatherSummary() {
    const g = globalThis;
    const cached = g.__campusmateWeatherCache?.payload;
    const ageMs = g.__campusmateWeatherCache
        ? Date.now() - g.__campusmateWeatherCache.cachedAtMs
        : Number.POSITIVE_INFINITY;
    if (cached && ageMs < 30 * 60 * 1000) {
        return formatWeatherContext(cached, true);
    }
    try {
        const lat = Number(process.env.NEXT_PUBLIC_CAMPUS_LAT) || 12.8666;
        const lon = Number(process.env.NEXT_PUBLIC_CAMPUS_LON) || 74.9255;
        const tz = process.env.NEXT_PUBLIC_CAMPUS_TIMEZONE?.trim() || "Asia/Kolkata";
        const params = new URLSearchParams({
            latitude: String(lat),
            longitude: String(lon),
            current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
            daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
            timezone: tz,
            forecast_days: "2",
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(3500),
        });
        if (res.ok) {
            const json = (await res.json());
            if (json.current && typeof json.current.temperature_2m === "number") {
                const temp = json.current.temperature_2m;
                const hum = json.current.relative_humidity_2m ?? 0;
                const wind = json.current.wind_speed_10m ?? 0;
                const rain = json.daily?.precipitation_probability_max?.[0] ?? 0;
                const tmax = json.daily?.temperature_2m_max?.[0] ?? temp;
                const tmin = json.daily?.temperature_2m_min?.[0] ?? temp;
                return [
                    `Location: Sahyadri Campus, Adyar (Mangaluru) — Source: Open-Meteo REST API (live public fetch).`,
                    `Current temperature: ${temp}°C, Humidity: ${hum}%, Wind: ${wind} km/h, Today rain probability max: ${rain}%, Temp range: ${tmin}°C–${tmax}°C.`,
                    `WMO weather code: ${json.current.weather_code ?? "unknown"}.`,
                ].join("\n");
            }
        }
    }
    catch {
        // non-fatal
    }
    if (cached) {
        return formatWeatherContext(cached, true) + " (Note: cached reading may be older than 30 minutes.)";
    }
    return "Live campus weather data is temporarily unavailable. Direct students to check the Campus Weather card on /dashboard.";
}
function formatWeatherContext(payload, isCached) {
    const tips = payload.suggestions.map((s) => `${s.title}: ${s.detail}`).join(" | ");
    const nextDays = payload.dailyForecast
        .slice(0, 3)
        .map((d) => `${d.label}: ${d.condition}, ${d.tempMinC}–${d.tempMaxC}°C, rain ${d.rainProbabilityMax}%`)
        .join("; ");
    return [
        `Location: ${payload.locationName} (Source: Open-Meteo CC BY 4.0, ${isCached ? "cached" : "live"}, fetchedAt: ${payload.fetchedAt})`,
        `Current: ${payload.current.temperatureC}°C (feels ${payload.current.apparentTemperatureC}°C), ${payload.current.condition}, Humidity ${payload.current.humidityPercent}%, Rain probability ${payload.current.rainProbabilityPercent}%, Wind ${payload.current.windSpeedKmh} km/h.`,
        `Forecast: ${nextDays}`,
        `Student suggestions: ${tips}`,
    ].join("\n");
}
/**
 * Grounded non-sensitive Sahyadri campus context built from the REAL campus dataset
 * extracted from the 49-page college map.pdf (Phase 10).
 *
 * ZERO fictional faculty or synthetic rooms!
 * ZERO student PII, passwords, emails, or restricted residential interiors!
 */
export async function buildNonSensitiveCampusContext() {
    const inpulseUrl = getSafeInPulseUrl();
    const weatherSummary = await getSafePublicWeatherSummary();
    const buildings = Object.values(REAL_BUILDINGS)
        .map((b) => `- ${b.legendNumber ? `[#${b.legendNumber}] ` : ""}${b.name} (${b.code}): ${b.description} (PDF p.${(b.sourcePages ?? []).join(",")})`)
        .join("\n");
    const floors = Object.values(REAL_FLOORS)
        .map((f) => `- ${f.buildingName} ${f.name} (Level ${f.level}): mapPlan=${f.mapPlanAvailable ? "YES" : "NO — no floor plan photo in PDF, routing unavailable"}${f.note ? ` | ${f.note}` : ""}`)
        .join("\n");
    const rooms = Object.values(REAL_ROOMS)
        .map((r) => `- [${r.buildingCode}] ${r.floorName} Room ${r.roomNumber}: ${r.name} (${r.category})${r.departmentName ? ` | ${r.departmentName}` : ""}${r.boardLabel ? ` | NOTE/CONFLICT: ${r.boardLabel}` : ""} [p.${(r.sourcePages ?? []).join(",")}]`)
        .join("\n");
    const labs = Object.values(REAL_LABS)
        .map((l) => `- ${l.abbreviation}: ${l.name} | Room ${l.roomNumber} (${l.floorName}, ${l.buildingName}) | Dept: ${l.departmentCode}${l.conflictId ? " [HAS SOURCE CONFLICT]" : ""}`)
        .join("\n");
    const navLabels = new Map(Object.values(REAL_NAV_NODES).map((n) => [n.id, n.label]));
    const directions = Object.values(REAL_NAV_EDGES)
        .filter((e) => e.id.endsWith("_f"))
        .map((e) => `- ${navLabels.get(e.fromNodeId) ?? e.fromNodeId} -> ${navLabels.get(e.toNodeId) ?? e.toNodeId}${e.floorChange ? " [STAIRS]" : ""}: ${e.instruction}`)
        .join("\n");
    const departments = Object.values(REAL_DEPARTMENTS)
        .map((d) => `- ${d.code} (${d.name}): HOD=${d.hodName ?? "not listed in PDF"} | Office=${d.officeRoomNumber ? `Room ${d.officeRoomNumber}` : "not printed"} | ${d.floorLabel}${d.intake ? ` | Intake: ${d.intake}` : ""}${d.coverageNote ? ` | ${d.coverageNote}` : ""}`)
        .join("\n");
    // Concise real faculty directory grouped by dept (Teaching vs Supporting separated; ZERO emails/phones/fake cabins)
    const teachingByDept = new Map();
    const supportingByDept = new Map();
    for (const f of Object.values(REAL_FACULTY)) {
        const label = `${f.fullName} (${f.designation}${f.qualifications ? `, ${f.qualifications}` : ""}${f.isFirstYearFaculty ? ", 1st Yr" : ""})`;
        const target = f.staffType === "SUPPORTING" ? supportingByDept : teachingByDept;
        if (!target.has(f.departmentCode))
            target.set(f.departmentCode, []);
        target.get(f.departmentCode).push(label);
    }
    const facultySection = Array.from(teachingByDept.entries())
        .map(([dept, names]) => `- ${dept} Teaching/Leadership: ${names.join("; ")}`)
        .join("\n");
    const supportingSection = Array.from(supportingByDept.entries())
        .map(([dept, names]) => `- ${dept} Supporting Staff: ${names.join("; ")}`)
        .join("\n");
    const conflicts = Object.values(REAL_CAMPUS_CONFLICTS)
        .map((c) => `- [${c.id}] ${c.title}: ${c.sources.map((s) => `${s.sourceLabel} (p.${s.sourcePages.join(",")}) = "${s.reportedValue}"`).join(" vs ")}`)
        .join("\n");
    // Only keep bundled sample PDF catalog metadata (non-sensitive)
    const demoDataset = createSyntheticDemoDataset("system", "Demo Catalog");
    const resources = Object.values(demoDataset.resources)
        .filter((r) => r.approvalStatus === "APPROVED")
        .map((r) => `- ${r.title} | Subject: ${r.subject} (${r.subjectCode}) | Branch: ${r.branch} Sem ${r.semester} | File: ${r.fileName} [BUNDLED_SAMPLE_PDF]`)
        .join("\n");
    return `
=== CAMPUSMATE PLATFORM PAGES (Use exact relative paths for links) ===
- /dashboard — Student Dashboard (live stats, shortcuts, weather card, InPulse redirect)
- /academics — My Academics — InPulse Portal redirect (${inpulseUrl}). Campusmate NEVER stores InPulse credentials or copies grades/attendance.
- /resources — Academic Resources (notes, lab manuals, internal QPs, bundled sample PDFs)
- /announcements — Announcements (college, department, exam notices; live official notices must be checked there)
- /reminders — Deadline Reminders (personal per-student CRUD task planner)
- /lost-found — Lost & Found (report, filter, claim, private chat, handover at Reception/safe campus spot)
- /navigation — Campus & Lab Finder (ALL 6 Sahyadri Main Building floor plans incl. Workshop insets, Master Plan walkways, corridor-only Dijkstra routing, Laboratory Finder ?tab=LABS, room links ?room=213)
- /faculty — Faculty Directory (Real Sahyadri faculty, supporting staff & leadership; ?q=Name; live availability defaults to "Status not updated")
- /hostel-assistance — Hostel–Day Scholar Assistance (voluntary pickups, single-helper lock, receipt notes, NO real payments)
- /impact — Community & SDGs
- /profile — Profile & Settings
- /assistant — Campusmate AI Assistant (read-only)

=== REAL SAHYADRI BUILDINGS & ZONES (college map.pdf p.6–13, p.17) ===
${buildings}

=== MAIN BUILDING FLOOR PLAN AVAILABILITY ===
${floors}

=== REAL ROOMS, OFFICES & FACILITIES (Leading zeros preserved!) ===
${rooms}

=== REAL LABORATORIES & CENTRES OF EXCELLENCE ===
${labs}

=== VERIFIED CORRIDOR & STAIRCASE DIRECTIONS (ALL 6 FLOORS — Ground through Fifth!) ===
${directions}
NOTE: All 6 Main Building floor plans (including Workshop insets) are mapped with corridor-validated Dijkstra routes via verified staircases only. NO lifts or wall shortcuts are invented. Distances are relative step estimates, NOT laser-measured meters.

=== REAL DEPARTMENTS & COVERAGE NOTES (p.47 + department boards) ===
${departments}

=== REAL TEACHING FACULTY & LEADERSHIP (NO fabricated emails/cabins/hours/live status!) ===
${facultySection}

=== REAL SUPPORTING STAFF (Keep separate from teaching faculty!) ===
${supportingSection}

IMPORTANT FACULTY RULES:
- Individual faculty cabin numbers, official email addresses, consultation hours, and live real-time availability are NOT in the PDF. Always say they are unavailable / "Status not updated" unless checked live on /faculty.
- Full faculty boards for Mechanical (ME), Civil (CE), Robotics, and CSE (AI & ML) are NOT in college map.pdf. Never claim the directory is exhaustive.

=== KNOWN UNRESOLVED SOURCE CONFLICTS (Report honestly — NEVER silently guess!) ===
${conflicts}

=== APPROVED BUNDLED SAMPLE ACADEMIC RESOURCES ===
${resources}

=== CAMPUS PROCEDURES ===
- Lost & Found (/lost-found): Report LOST/FOUND, submit ownership claim to open private chat, hand over safely on campus.
- Hostel–Day Scholar Assistance (/hostel-assistance): Voluntary request, atomic single-helper lock, agreed expense & receipt notes, NO real payments.
- InPulse Academic Portal (/academics): Direct HTTPS redirect to ${inpulseUrl} for official attendance, internal marks, and semester results.

=== LIVE CAMPUS WEATHER (OPEN-METEO PUBLIC REST API) ===
${weatherSummary}
`.trim();
}
const ASSISTANT_ROUTE_ALIASES = [
    [/\bphysics\b|\b213\b|\b218\b/i, "f2n_phy_218", "Physics Lab"],
    [/\bchemistry\b|\b215\b|\b240\b/i, "f2n_chem_240", "Chemistry Lab"],
    [/\bcse\s*lab\s*1\b|\b031\b/i, "gn_lab1_031", "CSE Computer Lab 1 (031)"],
    [/\bcse\s*lab\s*2\b|\b032\b/i, "gn_lab2_032", "CSE Computer Lab 2 (032)"],
    [/\bcse\s*lab\s*3\b|\b033\b/i, "gn_lab3_033", "CSE Computer Lab 3 (033)"],
    [/\bcse\s*lab\s*4\b|\b034\b/i, "gn_lab4_034", "CSE Computer Lab 4 (034)"],
    [/\bcse\b|\b039\b/i, "gn_cse_039", "CSE Department (039)"],
    [/\bprincipal\b|\b002\b/i, "gn_east_002", "Principal's Chamber (002)"],
    [/\bvice\s*principal\b|\b011\b/i, "gn_north_011", "Vice Principal's Office (011)"],
    [/\bhealth\b|\bcounsel/i, "gn_north_012", "Health & Counseling Centre (012)"],
    [/\blibrary\b|\b119\b/i, "f1n_lib_119", "Main Central Library (119)"],
    [/\bece\b|\b131\b/i, "f1n_ece_131", "ECE Department (131)"],
    [/\bise\b|\b227\b/i, "f2n_ise_227", "ISE Department (227)"],
    [/\bintel\b|\b230\b/i, "f2n_230", "Intel Lab (230)"],
    [/\benv\s*lab\b|\b321\b/i, "f3n_env_321", "ENV LAB 321 (Third Floor)"],
    [/\barm\s*lab\b|\b341\b/i, "f3n_arm_341", "ARM Lab (Third Floor)"],
    [/\bcyber\s*sec|\b406\b|\b401a\b/i, "f4n_406", "CoE Cyber Security (406)"],
    [/\bcv\s*lab\b|\b410\b/i, "f4n_410", "CV Lab (410, Fourth Floor)"],
    [/\bchairman\b|\b501\b/i, "f5n_501", "Chairman's Cabin (501)"],
    [/\bincubation\b|\b510\b/i, "f5n_510", "Incubation Centre (510)"],
    [/\bthird\s*floor\b|\b3rd\s*floor\b/i, "f3n_c_mid", "Third Floor Central Corridor"],
];
export function buildDeterministicRouteContext(userQuery) {
    const text = String(userQuery || "");
    if (!text)
        return "";
    const matched = [];
    const seen = new Set();
    for (const [rx, nodeId, label] of ASSISTANT_ROUTE_ALIASES) {
        if (rx.test(text) && !seen.has(nodeId)) {
            seen.add(nodeId);
            matched.push({ nodeId, label });
            if (matched.length >= 2)
                break;
        }
    }
    if (matched.length === 0)
        return "";
    const nodes = Object.values(REAL_NAV_NODES);
    const edges = Object.values(REAL_NAV_EDGES);
    const blocks = matched.map((m) => {
        const route = computeShortestIndoorRoute(nodes, edges, "gn_entry_main", m.nodeId);
        return `Destination: ${m.label}\n${formatRouteForAssistant(route)}`;
    });
    return `\n\n=== DETERMINISTIC VERIFIED ROUTE FROM MAIN ENTRANCE (DO NOT ALTER OR INVENT SHORTCUTS) ===\n${blocks.join("\n\n")}`;
}
