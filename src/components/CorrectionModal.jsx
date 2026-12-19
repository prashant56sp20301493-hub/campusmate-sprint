"use client";
import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { formatRtdbError, submitCorrectionReport } from "@/lib/rtdb-service";
export function CorrectionModal({ open, onClose, reporter, targetType, targetId, targetLabel, }) {
    const [description, setDescription] = useState("");
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState(null);
    const [done, setDone] = useState(false);
    if (!open)
        return null;
    async function handleSubmit(e) {
        e.preventDefault();
        if (description.trim().length < 5) {
            setErr("Please describe the correction (at least 5 characters).");
            return;
        }
        setBusy(true);
        setErr(null);
        try {
            await submitCorrectionReport(reporter, {
                targetType,
                targetId,
                targetLabel,
                description,
            });
            setDone(true);
            setDescription("");
            setTimeout(() => {
                setDone(false);
                onClose();
            }, 1400);
        }
        catch (error) {
            setErr(formatRtdbError(error, "Failed to submit correction report."));
        }
        finally {
            setBusy(false);
        }
    }
    return (<div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700">
              <AlertTriangle className="w-3.5 h-3.5"/> Report Correction
            </span>
            <h3 className="text-base font-bold text-[#0f274a] mt-0.5">{targetLabel}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal" className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4"/>
          </button>
        </div>

        {done ? (<div className="rounded-2xl bg-teal-50 border border-teal-200 p-4 flex items-center gap-2.5 text-xs font-semibold text-teal-900">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0"/>
            Correction submitted for staff review. Thank you!
          </div>) : (<form onSubmit={handleSubmit} className="space-y-3">
            {err && (<div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                {err}
              </div>)}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                What is inaccurate or outdated?
              </label>
              <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the correct room number, floor, faculty cabin, resource detail, or announcement update..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/30"/>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-[#0f274a] hover:bg-[#17396b] text-white text-xs font-semibold disabled:opacity-60">
                {busy ? "Submitting..." : "Submit Correction"}
              </button>
            </div>
          </form>)}
      </div>
    </div>);
}
