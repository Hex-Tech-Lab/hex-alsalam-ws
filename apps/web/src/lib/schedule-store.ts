"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import type { Department, Doctor } from "@hex-alsalam/domain/types";
import type {
  Appointment,
  AppointmentStatus,
  CreateBookingInput,
  DoctorShift,
  ScheduleException,
  SchedulingState,
} from "@hex-alsalam/domain/scheduling";
import {
  CreateBookingInputSchema,
  DoctorShiftSchema,
  ScheduleExceptionSchema,
  SchedulingStateSchema,
  buildSlotsForDate,
  formatIsoDate,
  hasTimeOverlap,
  makeReferenceCode,
  seedInitialSchedulingState,
} from "@hex-alsalam/domain/scheduling";

const STORAGE_KEY = "alsalam-scheduling-v1";
const listeners = new Set<() => void>();

let cachedState: SchedulingState | null = null;
let serverFallback: SchedulingState | null = null;

function notify() {
  for (const cb of listeners) cb();
}

function persist(next: SchedulingState) {
  cachedState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  notify();
}

function loadOrSeed(doctors: Doctor[], departments: Department[]): SchedulingState {
  if (cachedState) return cachedState;
  if (typeof window === "undefined") {
    if (!serverFallback) {
      serverFallback = { version: 1, shifts: [], exceptions: [], appointments: [], auditLog: [] };
    }
    return serverFallback;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = SchedulingStateSchema.safeParse(JSON.parse(raw));
      if (parsed.success && parsed.data.shifts.length > 0) {
        cachedState = parsed.data;
        return cachedState;
      }
    }
  } catch {
    // Re-seed if local cache is corrupted
  }
  const seeded = seedInitialSchedulingState(doctors, departments, formatIsoDate(new Date()));
  persist(seeded);
  return seeded;
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedState = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function appendAudit(state: SchedulingState, action: string, entityId: string, summary: string) {
  return [
    {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      atUtc: new Date().toISOString(),
      action,
      entityId,
      summary,
    },
    ...state.auditLog,
  ].slice(0, 60);
}

const ACTIVE_SET = new Set<AppointmentStatus>(["pending", "confirmed", "checked_in"]);

export function useScheduleStore(doctors: Doctor[], departments: Department[]) {
  const emptySnapshot = useMemo<SchedulingState>(
    () => ({ version: 1, shifts: [], exceptions: [], appointments: [], auditLog: [] }),
    []
  );

  const getSnapshot = useCallback(
    () => (typeof window === "undefined" ? emptySnapshot : loadOrSeed(doctors, departments)),
    [doctors, departments, emptySnapshot]
  );

  const state = useSyncExternalStore(subscribe, getSnapshot, () => emptySnapshot);

  useEffect(() => {
    if (typeof window !== "undefined" && !cachedState) {
      loadOrSeed(doctors, departments);
      notify();
    }
  }, [doctors, departments]);

  const addShift = useCallback(
    (input: Omit<DoctorShift, "id">): { ok: true; shift: DoctorShift } | { ok: false; error: string } => {
      const id = `sh-${input.docCd}-${input.weekday}-${Date.now()}`;
      const parsed = DoctorShiftSchema.safeParse({ ...input, id });
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid shift" };
      }
      const cur = loadOrSeed(doctors, departments);
      const overlap = cur.shifts.find(
        (s) =>
          s.docCd === parsed.data.docCd &&
          s.weekday === parsed.data.weekday &&
          hasTimeOverlap(s.startTime, s.endTime, parsed.data.startTime, parsed.data.endTime)
      );
      if (overlap) {
        return {
          ok: false,
          error: `Overlaps existing shift (${overlap.startTime}–${overlap.endTime})`,
        };
      }
      persist({
        ...cur,
        shifts: [...cur.shifts, parsed.data],
        auditLog: appendAudit(
          cur,
          "shift_added",
          id,
          `Added shift for physician #${parsed.data.docCd} (${parsed.data.startTime}–${parsed.data.endTime})`
        ),
      });
      return { ok: true, shift: parsed.data };
    },
    [doctors, departments]
  );

  const updateShift = useCallback(
    (shift: DoctorShift): { ok: true } | { ok: false; error: string } => {
      const parsed = DoctorShiftSchema.safeParse(shift);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid shift" };
      }
      const cur = loadOrSeed(doctors, departments);
      const overlap = cur.shifts.find(
        (s) =>
          s.id !== parsed.data.id &&
          s.docCd === parsed.data.docCd &&
          s.weekday === parsed.data.weekday &&
          hasTimeOverlap(s.startTime, s.endTime, parsed.data.startTime, parsed.data.endTime)
      );
      if (overlap) {
        return {
          ok: false,
          error: `Overlaps existing shift (${overlap.startTime}–${overlap.endTime})`,
        };
      }
      persist({
        ...cur,
        shifts: cur.shifts.map((s) => (s.id === parsed.data.id ? parsed.data : s)),
        auditLog: appendAudit(
          cur,
          "shift_updated",
          parsed.data.id,
          `Updated shift ${parsed.data.id} (${parsed.data.startTime}–${parsed.data.endTime}, ${parsed.data.slotMinutes}m slots)`
        ),
      });
      return { ok: true };
    },
    [doctors, departments]
  );

  const toggleShift = useCallback(
    (shiftId: string) => {
      const cur = loadOrSeed(doctors, departments);
      const target = cur.shifts.find((s) => s.id === shiftId);
      if (!target) return;
      persist({
        ...cur,
        shifts: cur.shifts.map((s) => (s.id === shiftId ? { ...s, active: !s.active } : s)),
        auditLog: appendAudit(
          cur,
          target.active ? "shift_paused" : "shift_resumed",
          shiftId,
          `${target.active ? "Paused" : "Resumed"} shift ${target.startTime}–${target.endTime}`
        ),
      });
    },
    [doctors, departments]
  );

  const deleteShift = useCallback(
    (shiftId: string) => {
      const cur = loadOrSeed(doctors, departments);
      persist({
        ...cur,
        shifts: cur.shifts.filter((s) => s.id !== shiftId),
        auditLog: appendAudit(cur, "shift_deleted", shiftId, `Removed shift ${shiftId}`),
      });
    },
    [doctors, departments]
  );

  const addException = useCallback(
    (input: Omit<ScheduleException, "id">): { ok: true } | { ok: false; error: string } => {
      const id = `exc-${input.docCd}-${input.date}-${Date.now()}`;
      const parsed = ScheduleExceptionSchema.safeParse({ ...input, id });
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid exception" };
      }
      const cur = loadOrSeed(doctors, departments);
      persist({
        ...cur,
        exceptions: [...cur.exceptions, parsed.data],
        auditLog: appendAudit(
          cur,
          "exception_added",
          id,
          `Blocked ${parsed.data.date} (${parsed.data.type}): ${parsed.data.reason}`
        ),
      });
      return { ok: true };
    },
    [doctors, departments]
  );

  const deleteException = useCallback(
    (excId: string) => {
      const cur = loadOrSeed(doctors, departments);
      persist({
        ...cur,
        exceptions: cur.exceptions.filter((e) => e.id !== excId),
        auditLog: appendAudit(cur, "exception_deleted", excId, `Removed blackout date ${excId}`),
      });
    },
    [doctors, departments]
  );

  const createBooking = useCallback(
    (input: CreateBookingInput): { ok: true; appointment: Appointment } | { ok: false; error: string } => {
      const parsed = CreateBookingInputSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid booking" };
      }
      const cur = loadOrSeed(doctors, departments);
      const v = parsed.data;
      const blocked = cur.exceptions.find((e) => e.docCd === v.docCd && e.date === v.date);
      if (blocked) {
        return { ok: false, error: `Doctor unavailable on ${v.date} (${blocked.reason})` };
      }
      const conflict = cur.appointments.find(
        (a) =>
          a.docCd === v.docCd &&
          a.date === v.date &&
          ACTIVE_SET.has(a.status) &&
          hasTimeOverlap(a.startTime, a.endTime, v.startTime, v.endTime)
      );
      if (conflict) {
        return {
          ok: false,
          error: `Slot conflicts with existing booking ${conflict.referenceCode} (${conflict.startTime}–${conflict.endTime})`,
        };
      }
      const nowUtc = new Date().toISOString();
      const apt: Appointment = {
        id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceCode: makeReferenceCode(v.date, Math.floor(Date.now() / 1000)),
        docCd: v.docCd,
        depCd: v.depCd,
        shiftId: v.shiftId,
        date: v.date,
        startTime: v.startTime,
        endTime: v.endTime,
        patientName: v.patientName,
        patientPhone: v.patientPhone,
        notes: v.notes ?? "",
        status: v.source === "walk_in" ? "confirmed" : "pending",
        source: v.source,
        createdAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
      };
      persist({
        ...cur,
        appointments: [apt, ...cur.appointments],
        auditLog: appendAudit(
          cur,
          "booking_created",
          apt.id,
          `Booked ${apt.referenceCode} for ${apt.patientName} on ${apt.date} ${apt.startTime}`
        ),
      });
      return { ok: true, appointment: apt };
    },
    [doctors, departments]
  );

  const updateBookingStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus) => {
      const cur = loadOrSeed(doctors, departments);
      const target = cur.appointments.find((a) => a.id === appointmentId);
      if (!target) return;
      persist({
        ...cur,
        appointments: cur.appointments.map((a) =>
          a.id === appointmentId ? { ...a, status, updatedAtUtc: new Date().toISOString() } : a
        ),
        auditLog: appendAudit(
          cur,
          `status_${status}`,
          appointmentId,
          `${target.referenceCode} -> ${status}`
        ),
      });
    },
    [doctors, departments]
  );

  const rescheduleBooking = useCallback(
    (
      appointmentId: string,
      newDate: string,
      newStartTime: string,
      newEndTime: string
    ): { ok: true } | { ok: false; error: string } => {
      const cur = loadOrSeed(doctors, departments);
      const target = cur.appointments.find((a) => a.id === appointmentId);
      if (!target) return { ok: false, error: "Appointment not found" };
      const blocked = cur.exceptions.find((e) => e.docCd === target.docCd && e.date === newDate);
      if (blocked) {
        return { ok: false, error: `Doctor blocked on ${newDate} (${blocked.reason})` };
      }
      const conflict = cur.appointments.find(
        (a) =>
          a.id !== appointmentId &&
          a.docCd === target.docCd &&
          a.date === newDate &&
          ACTIVE_SET.has(a.status) &&
          hasTimeOverlap(a.startTime, a.endTime, newStartTime, newEndTime)
      );
      if (conflict) {
        return {
          ok: false,
          error: `Conflicts with ${conflict.referenceCode} (${conflict.startTime}–${conflict.endTime})`,
        };
      }
      persist({
        ...cur,
        appointments: cur.appointments.map((a) =>
          a.id === appointmentId
            ? {
                ...a,
                date: newDate,
                startTime: newStartTime,
                endTime: newEndTime,
                updatedAtUtc: new Date().toISOString(),
              }
            : a
        ),
        auditLog: appendAudit(
          cur,
          "booking_rescheduled",
          appointmentId,
          `Moved ${target.referenceCode} to ${newDate} ${newStartTime}–${newEndTime}`
        ),
      });
      return { ok: true };
    },
    [doctors, departments]
  );

  const getAvailableSlots = useCallback(
    (date: string, docCd?: number) =>
      buildSlotsForDate(date, state.shifts, state.exceptions, state.appointments, docCd),
    [state.shifts, state.exceptions, state.appointments]
  );

  const resetMockData = useCallback(() => {
    const seeded = seedInitialSchedulingState(doctors, departments, formatIsoDate(new Date()));
    persist(seeded);
  }, [doctors, departments]);

  return {
    state,
    ready: state.shifts.length > 0,
    addShift,
    updateShift,
    toggleShift,
    deleteShift,
    addException,
    deleteException,
    createBooking,
    updateBookingStatus,
    rescheduleBooking,
    getAvailableSlots,
    resetMockData,
  };
}
