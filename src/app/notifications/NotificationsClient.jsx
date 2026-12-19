"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, CheckCheck, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import {
  formatRtdbError,
  markNotificationsRead,
  subscribeNotifications,
} from "@/lib/rtdb-service";

const CATEGORIES = [
  "ALL",
  "ANNOUNCEMENT",
  "DEADLINE",
  "LOST_FOUND",
  "ASSISTANCE",
  "CORRECTION",
  "MODERATION",
];

export function NotificationsClient({ user }) {
  const { profile: authProfile } = useAuth();
  const uid = authProfile?.uid || user.id;

  const [items, setItems] = useState([]);
  const [readFilter, setReadFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeNotifications(
      uid,
      (list) => {
        setItems(list);
        setErrorMsg(null);
      },
      (err) => setErrorMsg(formatRtdbError(err, "Unable to load notifications."))
    );
    return () => unsub();
  }, [uid]);

  const unreadIds = items.filter((n) => !n.isRead).map((n) => n.id);
  const filtered = items.filter((n) => {
    if (readFilter === "UNREAD" && n.isRead) return false;
    if (categoryFilter !== "ALL" && n.type !== categoryFilter) return false;
    return true;
  });

  async function handleMarkAll() {
    if (unreadIds.length === 0) return;
    setBusy(true);
    try {
      await markNotificationsRead(uid, unreadIds);
    } catch (err) {
      setErrorMsg(formatRtdbError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkOne(id) {
    try {
      await markNotificationsRead(uid, [id]);
    } catch (err) {
      setErrorMsg(formatRtdbError(err));
    }
  }

  return (
    <AppShell
      user={user}
      title="Notifications"
      subtitle="Your private real-time Campusmate alerts, announcements, reminders, and updates."
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReadFilter("ALL")}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                readFilter === "ALL"
                  ? "bg-[#0f274a] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setReadFilter("UNREAD")}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                readFilter === "UNREAD"
                  ? "bg-teal-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Unread ({unreadIds.length})
            </button>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter notifications by category"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === "ALL" ? "All Categories" : c.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={busy || unreadIds.length === 0}
            onClick={handleMarkAll}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0f274a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#193b6b] disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-xs">
            <Bell className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            <p>
              {readFilter === "UNREAD"
                ? "You are all caught up — zero unread notifications."
                : "No notifications match this filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <article
                key={n.id}
                className={`flex flex-col gap-3 rounded-3xl border p-4 shadow-xs transition sm:flex-row sm:items-start sm:justify-between ${
                  n.isRead
                    ? "border-slate-200 bg-white"
                    : "border-teal-200 bg-teal-50/40"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.isRead && (
                      <span className="h-2 w-2 rounded-full bg-teal-600" aria-label="Unread" />
                    )}
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {n.type}
                    </span>
                    {n.isDemo && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        DEMO
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">
                      {new Date(n.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[#0f274a]">{n.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-600">{n.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {n.link && (
                    <Link
                      href={n.link}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f274a] hover:bg-slate-50"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkOne(n.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      <Check className="h-3 w-3" /> Mark read
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
