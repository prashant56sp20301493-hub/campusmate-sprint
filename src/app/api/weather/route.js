import { NextResponse } from "next/server";
import { buildStudentSuggestions, mapWmoCode, } from "@/lib/weather";
const DEFAULT_LAT = 12.8666;
const DEFAULT_LON = 74.9255;
const DEFAULT_TIMEZONE = "Asia/Kolkata";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes to respect Open-Meteo free-tier IP limits
const FORCE_REFRESH_COOLDOWN_MS = 30 * 1000; // minimum 30s between upstream fetches
const g = globalThis;
function getCampusCoordinates() {
    const latNum = Number(process.env.NEXT_PUBLIC_CAMPUS_LAT);
    const lonNum = Number(process.env.NEXT_PUBLIC_CAMPUS_LON);
    const latitude = Number.isFinite(latNum) && latNum >= -90 && latNum <= 90 ? latNum : DEFAULT_LAT;
    const longitude = Number.isFinite(lonNum) && lonNum >= -180 && lonNum <= 180 ? lonNum : DEFAULT_LON;
    const timezone = process.env.NEXT_PUBLIC_CAMPUS_TIMEZONE?.trim() || DEFAULT_TIMEZONE;
    return { latitude, longitude, timezone };
}
function formatHourLabel(isoLocal) {
    const timePart = isoLocal.split("T")[1] || "";
    const [hStr, mStr] = timePart.split(":");
    const h = Number(hStr);
    if (!Number.isFinite(h))
        return isoLocal;
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mStr || "00"} ${suffix}`;
}
function formatDayLabel(isoDate, idx) {
    if (idx === 0)
        return "Today";
    if (idx === 1)
        return "Tomorrow";
    const d = new Date(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime()))
        return isoDate;
    return new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    }).format(d);
}
function normalizeOpenMeteo(raw, coords) {
    const cur = raw.current;
    if (!cur || typeof cur.temperature_2m !== "number") {
        throw new Error("Open-Meteo returned an incomplete current weather payload.");
    }
    const weatherCode = typeof cur.weather_code === "number" ? cur.weather_code : 0;
    const mapped = mapWmoCode(weatherCode);
    const hourlyTimes = raw.hourly?.time ?? [];
    const hourlyTemps = raw.hourly?.temperature_2m ?? [];
    const hourlyRain = raw.hourly?.precipitation_probability ?? [];
    const hourlyCodes = raw.hourly?.weather_code ?? [];
    // Match current hour slot (Open-Meteo returns local timestamps matching requested timezone)
    const currentHourPrefix = (cur.time || "").slice(0, 13);
    let startIdx = hourlyTimes.findIndex((t) => t.slice(0, 13) >= currentHourPrefix);
    if (startIdx < 0)
        startIdx = 0;
    const currentRainProb = typeof hourlyRain[startIdx] === "number"
        ? hourlyRain[startIdx]
        : typeof raw.daily?.precipitation_probability_max?.[0] === "number"
            ? raw.daily.precipitation_probability_max[0]
            : 0;
    const hourlyForecast = hourlyTimes
        .slice(startIdx, startIdx + 6)
        .map((time, offset) => {
        const i = startIdx + offset;
        const code = typeof hourlyCodes[i] === "number" ? hourlyCodes[i] : weatherCode;
        return {
            time,
            label: offset === 0 ? "Now" : formatHourLabel(time),
            temperatureC: Math.round((hourlyTemps[i] ?? cur.temperature_2m ?? 0) * 10) / 10,
            rainProbability: Math.round(hourlyRain[i] ?? 0),
            weatherCode: code,
            condition: mapWmoCode(code).condition,
        };
    });
    const dailyTimes = raw.daily?.time ?? [];
    const dailyForecast = dailyTimes.slice(0, 5).map((date, idx) => {
        const code = raw.daily?.weather_code?.[idx] ?? weatherCode;
        return {
            date,
            label: formatDayLabel(date, idx),
            tempMaxC: Math.round((raw.daily?.temperature_2m_max?.[idx] ?? cur.temperature_2m ?? 0) * 10) / 10,
            tempMinC: Math.round((raw.daily?.temperature_2m_min?.[idx] ?? cur.temperature_2m ?? 0) * 10) / 10,
            rainProbabilityMax: Math.round(raw.daily?.precipitation_probability_max?.[idx] ?? 0),
            weatherCode: code,
            condition: mapWmoCode(code).condition,
        };
    });
    const humidityPercent = Math.round(cur.relative_humidity_2m ?? 0);
    const windSpeedKmh = Math.round((cur.wind_speed_10m ?? 0) * 10) / 10;
    const temperatureC = Math.round(cur.temperature_2m * 10) / 10;
    return {
        locationName: "Sahyadri Campus, Adyar (Mangaluru)",
        coordinates: coords,
        current: {
            temperatureC,
            apparentTemperatureC: Math.round((cur.apparent_temperature ?? temperatureC) * 10) / 10,
            humidityPercent,
            rainProbabilityPercent: Math.round(currentRainProb),
            precipitationMm: Math.round((cur.precipitation ?? 0) * 10) / 10,
            windSpeedKmh,
            weatherCode,
            condition: mapped.condition,
            severity: mapped.severity,
            isDay: cur.is_day !== 0,
        },
        hourlyForecast,
        dailyForecast,
        suggestions: buildStudentSuggestions({
            temperatureC,
            humidityPercent,
            rainProbabilityPercent: currentRainProb,
            windSpeedKmh,
            severity: mapped.severity,
        }),
        fetchedAt: new Date().toISOString(),
        cached: false,
        stale: false,
        cacheTtlSeconds: Math.round(CACHE_TTL_MS / 1000),
        attribution: {
            provider: "Open-Meteo",
            license: "CC BY 4.0 (Non-commercial free tier)",
            url: "https://open-meteo.com/",
        },
    };
}
export async function GET(req) {
    const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
    const now = Date.now();
    const existing = g.__campusmateWeatherCache;
    if (existing) {
        const ageMs = now - existing.cachedAtMs;
        const withinTtl = ageMs < CACHE_TTL_MS;
        const withinCooldown = ageMs < FORCE_REFRESH_COOLDOWN_MS;
        if ((!forceRefresh && withinTtl) || (forceRefresh && withinCooldown)) {
            return NextResponse.json({
                ...existing.payload,
                cached: true,
                stale: false,
            }, {
                headers: {
                    "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
                },
            });
        }
    }
    const coords = getCampusCoordinates();
    const params = new URLSearchParams({
        latitude: String(coords.latitude),
        longitude: String(coords.longitude),
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
        hourly: "temperature_2m,precipitation_probability,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: coords.timezone,
        forecast_days: "5",
    });
    try {
        const upstream = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
            headers: {
                Accept: "application/json",
            },
        });
        if (!upstream.ok) {
            throw new Error(`Open-Meteo responded with HTTP ${upstream.status}.`);
        }
        const raw = (await upstream.json());
        const payload = normalizeOpenMeteo(raw, coords);
        g.__campusmateWeatherCache = { payload, cachedAtMs: now };
        return NextResponse.json(payload, {
            headers: {
                "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
            },
        });
    }
    catch (err) {
        if (existing) {
            return NextResponse.json({
                ...existing.payload,
                cached: true,
                stale: true,
            }, {
                headers: {
                    "Cache-Control": "no-store",
                },
            });
        }
        return NextResponse.json({
            error: err instanceof Error
                ? `Unable to fetch live campus weather: ${err.message}`
                : "Live campus weather is temporarily unavailable.",
        }, { status: 502 });
    }
}
