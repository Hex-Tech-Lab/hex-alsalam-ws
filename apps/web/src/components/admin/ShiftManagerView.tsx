"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Department, Doctor } from "@hex-alsalam/domain/types";
import { WEEKDAY_FULL, formatIsoDate } from "@hex-alsalam/domain/scheduling";
import { Icon } from "@/components/AppIcon";
import { useScheduleStore } from "@/lib/schedule-store";
import { AdminShell } from "./AdminShell";

const ShiftFormSchema = z
  .object({
    weekday: z.number().int().min(0).max(6),
    depCd: z.number().int().nonnegative().nullable(),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm"),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm"),
    slotMinutes: z.union([z.literal(15), z.literal(20), z.literal(30), z.literal(45), z.literal(60)]),
    bufferMinutes: z.number().int().min(0).max(30),
    roomLabel: z.string().trim().min(1).max(40),
    maxOverbook: z.number().int().min(0).max(5),
  })
  .refine((v) => v.endTime > v.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

const ExceptionFormSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date"),
  type: z.enum(["vacation", "conference", "holiday", "closure"]),
  reason: z.string().trim().min(2, "Enter a short reason").max(160),
});

type ShiftFormValues = z.infer<typeof ShiftFormSchema>;
type ExceptionFormValues = z.infer<typeof ExceptionFormSchema>;

interface ShiftManagerViewProps {
  clinics: Department[];
  services: Department[];
  doctors: Doctor[];
}

export function ShiftManagerView({ clinics, services, doctors }: ShiftManagerViewProps) {
  const allDepts = useMemo(() => [...clinics, ...services], [clinics, services]);
  const deptsById = useMemo(() => new Map(allDepts.map((d) => [d.depCd, d])), [allDepts]);

  const {
    state,
    addShift,
    toggleShift,
    deleteShift,
    addException,
    deleteException,
    resetMockData,
  } = useScheduleStore(doctors, allDepts);

  const [docSearch, setDocSearch] = useState("");
  const [selectedDocCd, setSelectedDocCd] = useState<number>(doctors[0]?.docCd ?? 0);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  const matchingDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.name.en.toLowerCase().includes(q) ||
        d.name.ar.toLowerCase().includes(q) ||
        d.title.en.toLowerCase().includes(q)
    );
  }, [doctors, docSearch]);

  const selectedDoc = doctors.find((d) => d.docCd === selectedDocCd) ?? doctors[0];
  const docShifts = useMemo(
    () =>
      state.shifts
        .filter((s) => s.docCd === selectedDocCd)
        .sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime)),
    [state.shifts, selectedDocCd]
  );
  const docExceptions = useMemo(
    () => state.exceptions.filter((e) => e.docCd === selectedDocCd),
    [state.exceptions, selectedDocCd]
  );

  const shiftForm = useForm<ShiftFormValues>({
    resolver: zodResolver(ShiftFormSchema),
    defaultValues: {
      weekday: 1,
      depCd: clinics[0]?.depCd ?? null,
      startTime: "10:00",
      endTime: "13:00",
      slotMinutes: 20,
      bufferMinutes: 0,
      roomLabel: "Clinic 105",
      maxOverbook: 0,
    },
  });

  const excForm = useForm<ExceptionFormValues>({
    resolver: zodResolver(ExceptionFormSchema),
    defaultValues: {
      date: formatIsoDate(new Date()),
      type: "vacation",
      reason: "Annual leave",
    },
  });

  const handleAddShift = shiftForm.handleSubmit((vals) => {
    const res = addShift({
      docCd: selectedDocCd,
      depCd: vals.depCd,
      weekday: vals.weekday,
      startTime: vals.startTime,
      endTime: vals.endTime,
      slotMinutes: vals.slotMinutes,
      bufferMinutes: vals.bufferMinutes,
      roomLabel: vals.roomLabel,
      maxOverbook: vals.maxOverbook,
      active: true,
    });
    setToast(res.ok ? { kind: "ok", msg: "Shift added — Clinic Schedules updated immediately." } : { kind: "err", msg: res.error });
  });

  const handleAddException = excForm.handleSubmit((vals) => {
    const res = addException({
      docCd: selectedDocCd,
      date: vals.date,
      type: vals.type,
      reason: vals.reason,
    });
    setToast(res.ok ? { kind: "ok", msg: `Blocked ${vals.date} for ${selectedDoc?.name.en}.` } : { kind: "err", msg: res.error });
  });

  return (
    <AdminShell
      active="manage"
      title="Manage Doctor Schedules & Blackouts"
      subtitle="Define weekly consultation shifts, slot lengths, buffers, rooms, and leave dates. Every change syncs instantly with Clinic Schedules."
      actions={
        <>
          <Link
            href="/admin/schedules/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950"
          >
            <Icon icon="lucide:calendar-days" width={15} height={15} />
            View Clinic Schedules
          </Link>
          <button
            type="button"
            onClick={() => {
              resetMockData();
              setToast({ kind: "ok", msg: "Reset shifts & sample bookings to published hospital defaults." });
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-rose-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Icon icon="lucide:rotate-ccw" width={14} height={14} />
            Reset Defaults
          </button>
        </>
      }
    >
      {toast && (
        <div
          className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
            toast.kind === "ok"
              ? "border-teal-300 bg-teal-50 text-teal-950 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
              : "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
          }`}
        >
          <span>{toast.msg}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <Icon icon="lucide:x" width={14} height={14} />
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Physician Picker */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1d2e]">
          <input
            value={docSearch}
            onChange={(e) => setDocSearch(e.target.value)}
            placeholder="Filter 200 physicians..."
            className="mb-3 min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
          />
          <ul className="max-h-[540px] space-y-1 overflow-y-auto pe-1">
            {matchingDocs.map((d) => {
              const count = state.shifts.filter((s) => s.docCd === d.docCd && s.active).length;
              const active = d.docCd === selectedDocCd;
              return (
                <li key={d.docCd}>
                  <button
                    type="button"
                    onClick={() => setSelectedDocCd(d.docCd)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-start text-xs transition ${
                      active
                        ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="truncate font-semibold">{d.name.en}</span>
                    <span className="shrink-0 tabular-nums opacity-80">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active Physician Shift Config */}
        <div className="space-y-6">
          {selectedDoc && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                {selectedDoc.name.en}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{selectedDoc.title.en}</p>

              <div className="mt-5 space-y-2.5">
                {docShifts.map((sh) => {
                  const dept = sh.depCd !== null ? deptsById.get(sh.depCd) : undefined;
                  return (
                    <div
                      key={sh.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                        sh.active
                          ? "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#0a1624]"
                          : "border-dashed border-slate-300 bg-slate-100/70 opacity-70 dark:border-slate-700 dark:bg-slate-900"
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">
                          {WEEKDAY_FULL.en[sh.weekday]} · {sh.startTime} – {sh.endTime}
                        </p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          {sh.roomLabel} · {sh.slotMinutes}m slots · Buffer {sh.bufferMinutes}m
                          {dept ? ` · ${dept.title.en}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleShift(sh.id)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {sh.active ? "Pause" : "Resume"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteShift(sh.id)}
                          aria-label="Delete shift"
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-rose-700 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
                {docShifts.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500 dark:border-slate-700">
                    No shifts defined yet for this physician. Add one below.
                  </p>
                )}
              </div>

              {/* Add Shift Form (RHF + Zod) */}
              <form onSubmit={handleAddShift} className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Add Weekly Shift</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-xs">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Day</span>
                    <select
                      {...shiftForm.register("weekday", { valueAsNumber: true })}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    >
                      {WEEKDAY_FULL.en.map((d, i) => (
                        <option key={d} value={i}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">From</span>
                    <input
                      type="time"
                      {...shiftForm.register("startTime")}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">To</span>
                    <input
                      type="time"
                      {...shiftForm.register("endTime")}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Slot (min)</span>
                    <select
                      {...shiftForm.register("slotMinutes", { valueAsNumber: true })}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    >
                      {[15, 20, 30, 45, 60].map((m) => (
                        <option key={m} value={m}>{m} min</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs sm:col-span-2">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Clinic / Service</span>
                    <select
                      {...shiftForm.register("depCd", {
                        setValueAs: (v) => (v === "" ? null : Number(v)),
                      })}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    >
                      {allDepts.map((dp) => (
                        <option key={dp.depCd} value={dp.depCd}>{dp.title.en}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block font-medium text-slate-600 dark:text-slate-300">Room</span>
                    <input
                      {...shiftForm.register("roomLabel")}
                      className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                    />
                  </label>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="min-h-10 w-full rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950"
                    >
                      Add Shift
                    </button>
                  </div>
                </div>
                {shiftForm.formState.errors.endTime && (
                  <p className="mt-2 text-xs text-rose-600">{shiftForm.formState.errors.endTime.message}</p>
                )}
              </form>
            </section>
          )}

          {/* Blackout / Leave Dates */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Leave & Blackout Dates</h2>
            <div className="mt-3 space-y-2">
              {docExceptions.map((exc) => (
                <div
                  key={exc.id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <span>
                    <strong className="font-semibold">{exc.date}</strong> · {exc.type} — {exc.reason}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteException(exc.id)}
                    className="font-semibold underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddException} className="mt-4 grid gap-3 sm:grid-cols-4">
              <input
                type="date"
                {...excForm.register("date")}
                className="min-h-10 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              />
              <select
                {...excForm.register("type")}
                className="min-h-10 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              >
                <option value="vacation">Vacation</option>
                <option value="conference">Conference</option>
                <option value="holiday">Holiday</option>
                <option value="closure">Closure</option>
              </select>
              <input
                placeholder="Reason..."
                {...excForm.register("reason")}
                className="min-h-10 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              />
              <button
                type="submit"
                className="min-h-10 rounded-xl border border-amber-400 bg-amber-100 px-3 text-xs font-semibold text-amber-950 hover:bg-amber-200 dark:border-amber-700 dark:bg-amber-900/60 dark:text-amber-100"
              >
                Block Date
              </button>
            </form>
          </section>

          {/* Recent Audit Log */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Recent Schedule Activity</h2>
            <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto text-xs text-slate-600 dark:text-slate-300">
              {state.auditLog.slice(0, 15).map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-1.5 dark:border-slate-800">
                  <span>{entry.summary}</span>
                  <span className="font-mono text-[11px] text-slate-400">{entry.atUtc.slice(0, 19).replace("T", " ")}Z</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
