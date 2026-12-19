"use client";
import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, ExternalLink, Lightbulb, MapPin, RefreshCw, Sun, Umbrella, Wind, } from "lucide-react";
function WeatherIcon({ severity, isDay = true, className = "w-6 h-6", }) {
    if (severity === "storm")
        return <CloudLightning className={className}/>;
    if (severity === "rain")
        return <CloudRain className={className}/>;
    if (severity === "fog")
        return <CloudFog className={className}/>;
    if (severity === "clear") {
        return isDay ? <Sun className={className}/> : <CloudSun className={className}/>;
    }
    return <Cloud className={className}/>;
}
export function CampusWeatherCard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const loadWeather = useCallback(async (force = false) => {
        if (force) {
            setRefreshing(true);
        }
        else {
            setLoading(true);
        }
        setError(null);
        try {
            const url = force ? "/api/weather?refresh=1" : "/api/weather";
            const res = await fetch(url, { cache: "no-store" });
            const json = (await res.json());
            if (!res.ok) {
                throw new Error(json.error || `Weather API returned HTTP ${res.status}.`);
            }
            setData(json);
        }
        catch (err) {
            setError(err instanceof Error
                ? err.message
                : "Unable to load campus weather. Please try again.");
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);
    useEffect(() => {
        loadWeather(false);
    }, [loadWeather]);
    if (loading && !data) {
        return (<section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs animate-pulse space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-48 bg-slate-200 rounded-lg"/>
          <div className="h-8 w-24 bg-slate-200 rounded-xl"/>
        </div>
        <div className="grid sm:grid-cols-4 gap-3">
          <div className="h-20 bg-slate-100 rounded-2xl sm:col-span-2"/>
          <div className="h-20 bg-slate-100 rounded-2xl"/>
          <div className="h-20 bg-slate-100 rounded-2xl"/>
        </div>
      </section>);
    }
    return (<section aria-label="Live Campus Weather" className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f274a] via-[#133362] to-[#0f4c5c] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
            <MapPin className="w-3.5 h-3.5 shrink-0"/>
            <span className="truncate">
              {data?.locationName || "Sahyadri Campus, Adyar (Mangaluru)"}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold mt-0.5 flex items-center gap-2">
            Live Campus Weather
            {data?.cached && !data.stale && (<span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-teal-100">
                Cached
              </span>)}
            {data?.stale && (<span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200">
                Offline fallback
              </span>)}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {data?.fetchedAt && (<span className="text-[11px] text-slate-200/90 hidden sm:inline">
              Updated{" "}
              {new Intl.DateTimeFormat("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
                timeZone: "Asia/Kolkata",
            }).format(new Date(data.fetchedAt))}{" "}
              IST
            </span>)}
          <button type="button" onClick={() => loadWeather(true)} disabled={refreshing} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition disabled:opacity-60">
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}/>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-5">
        {error && !data && (<div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"/>
              <span>{error}</span>
            </div>
            <button type="button" onClick={() => loadWeather(true)} className="px-3 py-1.5 rounded-xl bg-rose-700 text-white font-semibold hover:bg-rose-800 shrink-0">
              Retry
            </button>
          </div>)}

        {error && data && (<div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
            Could not refresh right now — showing last cached weather. ({error})
          </div>)}

        {data && (<>
            {/* Current metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="col-span-2 rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#0f274a] leading-none">
                    {data.current.temperatureC.toFixed(1)}°C
                  </div>
                  <div className="text-xs font-semibold text-teal-700 mt-1.5">
                    {data.current.condition}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Feels like {data.current.apparentTemperatureC.toFixed(1)}°C
                  </div>
                </div>
                <div className="h-14 w-14 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                  <WeatherIcon severity={data.current.severity} isDay={data.current.isDay} className="w-8 h-8"/>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Umbrella className="w-3.5 h-3.5 text-blue-600"/>
                  Rain Chance
                </div>
                <div className="text-2xl font-bold text-[#0f274a] mt-1">
                  {data.current.rainProbabilityPercent}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Precip: {data.current.precipitationMm} mm
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Droplets className="w-3.5 h-3.5 text-teal-600"/>
                  Humidity &amp; Wind
                </div>
                <div className="text-2xl font-bold text-[#0f274a] mt-1">
                  {data.current.humidityPercent}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 inline-flex items-center gap-1">
                  <Wind className="w-3 h-3"/> {data.current.windSpeedKmh} km/h
                </div>
              </div>
            </div>

            {/* Upcoming Hourly + 5-Day Forecast */}
            <div className="grid lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-2 min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Next Hours on Campus
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {data.hourlyForecast.map((h) => (<div key={h.time} className="rounded-xl bg-slate-50 border border-slate-200 p-2 text-center min-w-0">
                      <div className="text-[10px] font-semibold text-slate-500 truncate">
                        {h.label}
                      </div>
                      <div className="text-sm font-bold text-[#0f274a] mt-0.5">
                        {Math.round(h.temperatureC)}°
                      </div>
                      <div className="text-[10px] font-medium text-blue-700 mt-0.5">
                        {h.rainProbability}%
                      </div>
                    </div>))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-2 min-w-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  5-Day Outlook
                </h3>
                <div className="space-y-1.5">
                  {data.dailyForecast.map((d) => (<div key={d.date} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs">
                      <span className="font-semibold text-[#0f274a] w-24 shrink-0 truncate">
                        {d.label}
                      </span>
                      <span className="text-slate-600 truncate flex-1">{d.condition}</span>
                      <span className="text-blue-700 font-medium shrink-0">
                        {d.rainProbabilityMax}%
                      </span>
                      <span className="font-bold text-[#0f274a] shrink-0 text-right w-20">
                        {Math.round(d.tempMinC)}° / {Math.round(d.tempMaxC)}°
                      </span>
                    </div>))}
                </div>
              </div>
            </div>

            {/* Weather-Based Student Suggestions */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500"/>
                Suggestions for Students
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data.suggestions.map((tip) => (<div key={tip.title} className={`rounded-2xl p-3 border text-xs ${tip.tone === "warn"
                    ? "bg-amber-50 border-amber-200 text-amber-950"
                    : tip.tone === "good"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                        : "bg-blue-50/70 border-blue-200 text-slate-800"}`}>
                    <div className="font-bold">{tip.title}</div>
                    <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">{tip.detail}</p>
                  </div>))}
              </div>
            </div>

            {/* Attribution Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
              <span>
                Weather data by{" "}
                <a href={data.attribution.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-700 hover:underline inline-flex items-center gap-0.5">
                  {data.attribution.provider} <ExternalLink className="w-2.5 h-2.5"/>
                </a>{" "}
                ({data.attribution.license})
              </span>
              <span>
                Coordinates: {data.coordinates.latitude.toFixed(4)}°N,{" "}
                {data.coordinates.longitude.toFixed(4)}°E • Cache TTL: 10m
              </span>
            </div>
          </>)}
      </div>
    </section>);
}
