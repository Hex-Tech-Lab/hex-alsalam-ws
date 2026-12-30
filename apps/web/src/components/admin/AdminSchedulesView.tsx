"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import type { Department, Doctor } from "@hex-alsalam/domain/types";
import type { AppointmentStatus } from "@hex-alsalam/domain/scheduling";
import { formatIsoDate } from "@hex-alsalam/domain/scheduling";
import { Icon } from "@/components/AppIcon";
import { useScheduleStore } from "@/lib/schedule-store";
import { AdminLiveSyncPanel } from "./AdminLiveSyncPanel";
import { AdminShell } from "./AdminShell";
import { AppointmentsTable } from "./AppointmentsTable";
import { ScheduleXBoard } from "./ScheduleXBoard";

const QuickBookSchema = z.object({
  docCd: z.number().int().nonnegative(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date"),
  slotKey: z.string().min(1, "Select an open slot"),
  patientName: z.string().trim().min(2, "Enter patient full name"),
  patientPhone: z.string().trim().min(7, "Enter a valid phone number"),
  source: z.enum(["walk_in", "phone", "web"]),
  notes: z.string().trim().max(400).optional(),
});

type QuickBookValues = z.infer<typeof QuickBookSchema>;

interface AdminSchedulesViewProps {
  clinics: Department[];
  services: Department[];
  doctors: Doctor[];
}

export function AdminSchedulesView({ clinics, services, doctors }: AdminSchedulesViewProps) {
  const allDepts = useMemo(() => [...clinics, ...services], [clinics, services]);
  const doctorsById = useMemo(() => new Map(doctors.map((d) => [d.docCd, d])), [doctors]);
  const deptsById = useMemo(() => new Map(allDepts.map((d) => [d.depCd, d])), [allDepts]);

  const {
    state,
    createBooking,
    updateBookingStatus,
    rescheduleBooking,
    getAvailableSlots,
  } = useScheduleStore(doctors, allDepts);

  const [selectedDepCd, setSelectedDepCd] = useState<string>("all");
  const [selectedDocCd, setSelectedDocCd] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>("all");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filteredDoctors = useMemo(() => {
    if (selectedDepCd === "all") return doctors;
    const dept = deptsById.get(Number(selectedDepCd));
    const allowed = new Set(dept?.linkedDocCds ?? []);
    return doctors.filter((d) => allowed.has(d.docCd));
  }, [doctors, selectedDepCd, deptsById]);

  const filteredShifts = useMemo(() => {
    return state.shifts.filter((s) => {
      if (selectedDepCd !== "all" && s.depCd !== Number(selectedDepCd)) return false;
      if (selectedDocCd !== "all" && s.docCd !== Number(selectedDocCd)) return false;
      return true;
    });
  }, [state.shifts, selectedDepCd, selectedDocCd]);

  const filteredAppointments = useMemo(() => {
    return state.appointments.filter((a) => {
      if (selectedDepCd !== "all" && a.depCd !== Number(selectedDepCd)) return false;
      if (selectedDocCd !== "all" && a.docCd !== Number(selectedDocCd)) return false;
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      return true;
    });
  }, [state.appointments, selectedDepCd, selectedDocCd, statusFilter]);

  const kpis = useMemo(() => {
    const active = filteredAppointments.filter(
      (a) => a.status === "pending" || a.status === "confirmed" || a.status === "checked_in"
    ).length;
    const pending = filteredAppointments.filter((a) => a.status === "pending").length;
    const checkedIn = filteredAppointments.filter((a) => a.status === "checked_in").length;
    return {
      shifts: filteredShifts.filter((s) => s.active).length,
      active,
      pending,
      checkedIn,
    };
  }, [filteredAppointments, filteredShifts]);

  const form = useForm<QuickBookValues>({
    resolver: zodResolver(QuickBookSchema),
    defaultValues: {
      docCd: doctors[0]?.docCd ?? 0,
      date: formatIsoDate(new Date()),
      slotKey: "",
      patientName: "",
      patientPhone: "",
      source: "walk_in",
      notes: "",
    },
  });

  const watchedDocCd = useWatch({ control: form.control, name: "docCd" });
  const watchedDate = useWatch({ control: form.control, name: "date" });
  const candidateSlots = useMemo(
    () => getAvailableSlots(watchedDate, watchedDocCd).filter((s) => s.available),
    [getAvailableSlots, watchedDate, watchedDocCd]
  );

  const openQuickBook = () => {
    const preferredDoc =
      selectedDocCd !== "all" ? Number(selectedDocCd) : filteredDoctors[0]?.docCd ?? doctors[0]?.docCd ?? 0;
    form.reset({
      docCd: preferredDoc,
      date: formatIsoDate(new Date()),
      slotKey: "",
      patientName: "",
      patientPhone: "",
      source: "walk_in",
      notes: "",
    });
    setFeedback(null);
    dialogRef.current?.showModal();
  };

  const submitBookingValues = (values: QuickBookValues) => {
    const [shiftId, startTime, endTime] = values.slotKey.split("|");
    const shift = state.shifts.find((s) => s.id === shiftId);
    const res = createBooking({
      docCd: values.docCd,
      depCd: shift?.depCd ?? null,
      shiftId: shiftId || null,
      date: values.date,
      startTime,
      endTime,
      patientName: values.patientName,
      patientPhone: values.patientPhone,
      notes: values.notes ?? "",
      source: values.source,
    });
    if (!res.ok) {
      setFeedback({ kind: "err", msg: res.error });
      return;
    }
    dialogRef.current?.close();
    setFeedback({
      kind: "ok",
      msg: `Booked ${res.appointment.referenceCode} for ${res.appointment.patientName} (${res.appointment.date} ${res.appointment.startTime}).`,
    });
  };

  const handleReschedule = (id: string, d: string, st: string, et: string) => {
    const res = rescheduleBooking(id, d, st, et);
    setFeedback(
      res.ok
        ? { kind: "ok", msg: `Rescheduled appointment to ${d} ${st}–${et}.` }
        : { kind: "err", msg: res.error }
    );
  };

  return (
    <AdminShell
      active="schedules"
      title="Clinic & Physician Schedules"
      subtitle="Browse active outpatient clinics, filter by physician or status, drag bookings on the calendar, and create walk-in appointments linked live to Manage Doctor Shifts."
      actions={
        <>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <Icon icon="lucide:printer" width={15} height={15} />
            Print Roster
          </button>
          <button
            type="button"
            onClick={openQuickBook}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
          >
            <Icon icon="lucide:calendar-plus" width={15} height={15} />
            New Appointment
          </button>
        </>
      }
    >
      {feedback && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.kind === "ok"
              ? "border-teal-300 bg-teal-50 text-teal-950 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
              : "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
          }`}
        >
          <span>{feedback.msg}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
            <Icon icon="lucide:x" width={14} height={14} />
          </button>
        </div>
      )}

      <AdminLiveSyncPanel doctorsById={doctorsById} />

      {/* KPI Summary */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Active Weekly Shifts", val: kpis.shifts, icon: "lucide:clock" },
          { label: "Active Bookings", val: kpis.active, icon: "lucide:calendar-check" },
          { label: "Pending Confirmation", val: kpis.pending, icon: "lucide:hourglass" },
          { label: "Checked In", val: kpis.checkedIn, icon: "lucide:user-check" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1d2e]"
          >
            <Icon icon={item.icon} width={18} height={18} className="text-teal-700 dark:text-teal-300" />
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">{item.val}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-4 dark:border-slate-800 dark:bg-[#0f1d2e] print:hidden">
        <label className="block text-xs">
          <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">Clinic / Service</span>
          <select
            value={selectedDepCd}
            onChange={(e) => {
              setSelectedDepCd(e.target.value);
              setSelectedDocCd("all");
            }}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
          >
            <option value="all">All Clinics & Services ({allDepts.length})</option>
            <optgroup label="Outpatient Clinics">
              {clinics.map((c) => (
                <option key={c.depCd} value={String(c.depCd)}>
                  {c.title.en} ({c.linkedDocCds?.length ?? 0})
                </option>
              ))}
            </optgroup>
            <optgroup label="Diagnostic Services">
              {services.map((s) => (
                <option key={s.depCd} value={String(s.depCd)}>
                  {s.title.en}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block text-xs">
          <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">Physician</span>
          <select
            value={selectedDocCd}
            onChange={(e) => setSelectedDocCd(e.target.value)}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
          >
            <option value="all">All Physicians ({filteredDoctors.length})</option>
            {filteredDoctors.map((d) => (
              <option key={d.docCd} value={String(d.docCd)}>
                {d.name.en}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">Booking Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | AppointmentStatus)}
            className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked In</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <div className="flex items-end">
          <Link
            href="/admin/manage-schedules/"
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 text-xs font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
          >
            <Icon icon="lucide:settings-2" width={14} height={14} />
            Edit Doctor Shifts
          </Link>
        </div>
      </div>

      {/* Live Schedule-X Board */}
      <section className="mb-8">
        <ScheduleXBoard
          appointments={filteredAppointments}
          shifts={filteredShifts}
          doctorsById={doctorsById}
          deptsById={deptsById}
          onReschedule={handleReschedule}
        />
      </section>

      {/* TanStack Table Appointments Ledger */}
      <section>
        <AppointmentsTable
          appointments={filteredAppointments}
          doctorsById={doctorsById}
          deptsById={deptsById}
          onStatusChange={updateBookingStatus}
        />
      </section>

      {/* Quick Booking Dialog (React Hook Form + Zod v4) */}
      <dialog
        ref={dialogRef}
        aria-labelledby="quick-book-title"
        className="m-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-[#0f1d2e]"
      >
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="quick-book-title" className="text-lg font-semibold text-slate-950 dark:text-white">
              New Walk-In / Phone Appointment
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Icon icon="lucide:x" width={18} height={18} />
            </button>
          </div>

          <form onSubmit={(e) => void form.handleSubmit(submitBookingValues)(e)} className="space-y-4">
            <label className="block text-xs">
              <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Physician</span>
              <select
                {...form.register("docCd", { valueAsNumber: true })}
                className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              >
                {doctors.map((d) => (
                  <option key={d.docCd} value={d.docCd}>
                    {d.name.en}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Date</span>
                <input
                  type="date"
                  {...form.register("date")}
                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                />
              </label>

              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Source</span>
                <select
                  {...form.register("source")}
                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                >
                  <option value="walk_in">Walk-in Desk</option>
                  <option value="phone">Phone (15745)</option>
                  <option value="web">Online Request</option>
                </select>
              </label>
            </div>

            <label className="block text-xs">
              <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Available Shift Slots ({candidateSlots.length})
              </span>
              <select
                {...form.register("slotKey")}
                className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              >
                <option value="">
                  {candidateSlots.length > 0 ? "Choose a slot..." : "No open slots on this date"}
                </option>
                {candidateSlots.map((sl) => (
                  <option key={`${sl.shiftId}|${sl.startTime}`} value={`${sl.shiftId}|${sl.startTime}|${sl.endTime}`}>
                    {sl.startTime} – {sl.endTime} · {sl.roomLabel}
                  </option>
                ))}
              </select>
              {form.formState.errors.slotKey && (
                <p className="mt-1 text-rose-600">{form.formState.errors.slotKey.message}</p>
              )}
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Patient Name</span>
                <input
                  {...form.register("patientName")}
                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                />
                {form.formState.errors.patientName && (
                  <p className="mt-1 text-rose-600">{form.formState.errors.patientName.message}</p>
                )}
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Phone</span>
                <input
                  {...form.register("patientPhone")}
                  className="min-h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
                />
                {form.formState.errors.patientPhone && (
                  <p className="mt-1 text-rose-600">{form.formState.errors.patientPhone.message}</p>
                )}
              </label>
            </div>

            <label className="block text-xs">
              <span className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">Notes</span>
              <textarea
                rows={2}
                {...form.register("notes")}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#0a1624] dark:text-white"
              />
            </label>

            <button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950"
            >
              Confirm Booking
            </button>
          </form>
        </div>
      </dialog>
    </AdminShell>
  );
}
