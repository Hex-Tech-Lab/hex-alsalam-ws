"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/AppIcon";
import {
  fetchLiveAdminState,
  fetchSmsMetrics,
  type LiveAdminAppointment,
  type SmsLatencyStats,
  updateLiveAppointmentStatus,
} from "@/lib/alsalam-api";

const KEY_STORAGE = "alsalam-admin-api-key";
const STATUSES = ["pending", "confirmed", "checked_in", "completed", "cancelled", "no_show"] as const;

interface AdminLiveSyncPanelProps {
  doctorsById: Map<number, { name: { en: string } }>;
}

export function AdminLiveSyncPanel({ doctorsById }: AdminLiveSyncPanelProps) {
  const [open, setOpen] = useState(false);
  const [keyInput, setKeyInput] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.sessionStorage.getItem(KEY_STORAGE) ?? "";
    } catch {
      return "";
    }
  });
  const [loading, setLoading] = useState(false);
  const [liveRows, setLiveRows] = useState<LiveAdminAppointment[] | null>(null);
  const [meta, setMeta] = useState<{ shifts: number; audits: number } | null>(null);
  const [smsStats, setSmsStats] = useState<{
    api: SmsLatencyStats | null;
    dlr: SmsLatencyStats | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSync = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setError("Enter the staff admin key to sync live bookings.");
      return;
    }
    setLoading(true);
    setError(null);
    const [res, smsRes] = await Promise.all([
      fetchLiveAdminState(trimmed),
      fetchSmsMetrics(trimmed),
    ]);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Sync failed");
      toast.error(res.error || "Sync failed");
      return;
    }
    try {
      window.sessionStorage.setItem(KEY_STORAGE, trimmed);
    } catch {
      // Ignore storage errors
    }
    setLiveRows(res.appointments ?? []);
    setMeta({ shifts: res.shiftsCount ?? 0, audits: res.auditCount ?? 0 });
    if (smsRes.ok) {
      setSmsStats({ api: smsRes.apiLatency ?? null, dlr: smsRes.deliveryLatency ?? null });
    }
    toast.success(`Synced ${(res.appointments ?? []).length} live bookings from database`);
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    const res = await updateLiveAppointmentStatus(trimmed, id, nextStatus);
    if (!res.ok) {
      toast.error(res.error || "Failed to update status");
      return;
    }
    setLiveRows((prev) =>
      prev ? prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)) : prev
    );
    toast.success(`Status updated to ${nextStatus}`);
  };

  return (
    <div className="mb-6 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1d2e] print:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-900/60"
      >
        <span className="inline-flex items-center gap-2">
          <Icon icon="lucide:settings-2" width={15} height={15} className="text-teal-700 dark:text-teal-300" />
          Live Database Sync (Two-Way Appointments)
          {meta && (
            <span className="tag-rect tag-emerald tabular-nums">
              {liveRows?.length ?? 0} bookings · {meta.shifts} shifts · {meta.audits} logs
            </span>
          )}
        </span>
        <Icon icon={open ? "lucide:chevron-down" : "lucide:chevron-right"} width={15} height={15} />
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Staff Admin Key (kept in sessionStorage only)"
              className="min-h-9 min-w-[260px] flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={loading}
              onClick={handleSync}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-500 dark:text-teal-950"
            >
              <Icon icon="lucide:rotate-ccw" width={13} height={13} />
              {loading ? "Syncing…" : "Sync Live DB"}
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">{error}</p>}

          {smsStats && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                <p className="font-semibold text-slate-600 dark:text-slate-400">WhySMS API Send Latency</p>
                <p className="mt-0.5 font-mono text-slate-900 tabular-nums dark:text-white">
                  {smsStats.api
                    ? `n=${smsStats.api.count} · avg ${smsStats.api.avgMs}ms · p95 ${smsStats.api.p95Ms}ms · max ${smsStats.api.maxMs}ms`
                    : "No tracked sends yet"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                <p className="font-semibold text-slate-600 dark:text-slate-400">WhySMS Carrier Delivery (OTP SLA)</p>
                <p className="mt-0.5 font-mono text-slate-900 tabular-nums dark:text-white">
                  {smsStats.dlr
                    ? `n=${smsStats.dlr.count} · avg ${(smsStats.dlr.avgMs / 1000).toFixed(2)}s · p95 ${(smsStats.dlr.p95Ms / 1000).toFixed(2)}s`
                    : "Waiting for DLR callbacks"}
                </p>
              </div>
            </div>
          )}

          {liveRows && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    <th className="py-2 pe-3 font-semibold">Ref</th>
                    <th className="py-2 pe-3 font-semibold">Patient</th>
                    <th className="py-2 pe-3 font-semibold">Doctor</th>
                    <th className="py-2 pe-3 font-semibold">Date &amp; Time</th>
                    <th className="py-2 pe-3 font-semibold">Source</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {liveRows.slice(0, 25).map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 pe-3 font-mono text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                        {r.referenceCode}
                      </td>
                      <td className="py-2 pe-3">
                        <div className="font-medium text-slate-900 dark:text-white">{r.patientName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.patientPhone}</div>
                      </td>
                      <td className="py-2 pe-3 text-slate-700 dark:text-slate-300">
                        {doctorsById.get(r.docCd)?.name.en ?? `Doc #${r.docCd}`}
                      </td>
                      <td className="py-2 pe-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {r.date} · {r.startTime}–{r.endTime}
                      </td>
                      <td className="py-2 pe-3 uppercase text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {r.source}
                      </td>
                      <td className="py-2">
                        <select
                          aria-label={`Status for ${r.referenceCode}`}
                          value={r.status}
                          onChange={(e) => handleStatusChange(r.id, e.target.value)}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {liveRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500">
                        No live appointments found in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
