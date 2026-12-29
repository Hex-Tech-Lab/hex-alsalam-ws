import type { Department, Doctor } from "../types";
import type {
  Appointment,
  AppointmentStatus,
  AvailableSlot,
  DoctorShift,
  ScheduleException,
  SchedulingState,
} from "./schemas";

const WEEKDAY_MAP: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export const WEEKDAY_LABELS = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  fr: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
} as const;

export const WEEKDAY_FULL = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  fr: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
} as const;

const ACTIVE_STATUSES = new Set<AppointmentStatus>(["pending", "confirmed", "checked_in"]);

const MOCK_PATIENTS = [
  { name: "Karim Hassan", phone: "01001234567" },
  { name: "Nadia El-Masry", phone: "01223456789" },
  { name: "Tarek Mansour", phone: "01119876543" },
  { name: "Salma Abdelrahman", phone: "01095551234" },
  { name: "Mina Girgis", phone: "01287774321" },
  { name: "Heba El-Shazly", phone: "01062228899" },
  { name: "Omar Farouk", phone: "01554443322" },
  { name: "Marianne Youssef", phone: "01201116655" },
  { name: "Youssef Adel", phone: "01143339988" },
  { name: "Laila Kamel", phone: "01026667744" },
];

export function parseClockTo24h(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const meridiem = m[3]?.toUpperCase();
  if (meridiem === "PM" && hh < 12) hh += 12;
  if (meridiem === "AM" && hh === 12) hh = 0;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(total: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, total));
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

export function formatIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function isoWeekday(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function makeReferenceCode(isoDate: string, seedNum: number): string {
  const compact = isoDate.replace(/-/g, "");
  return `ALS-${compact}-${String(1000 + (seedNum % 9000))}`;
}

export function hasTimeOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return timeToMinutes(aStart) < timeToMinutes(bEnd) && timeToMinutes(bStart) < timeToMinutes(aEnd);
}

/**
 * Generates bookable slots for a given date from shifts, exceptions, and existing appointments.
 */
export function buildSlotsForDate(
  date: string,
  shifts: DoctorShift[],
  exceptions: ScheduleException[],
  appointments: Appointment[],
  docCd?: number
): AvailableSlot[] {
  const weekday = isoWeekday(date);
  const matching = shifts.filter(
    (s) => s.weekday === weekday && (docCd === undefined || s.docCd === docCd)
  );
  const slots: AvailableSlot[] = [];

  for (const shift of matching) {
    const blocked = exceptions.some((e) => e.docCd === shift.docCd && e.date === date);
    const startMin = timeToMinutes(shift.startTime);
    const endMin = timeToMinutes(shift.endTime);
    const step = shift.slotMinutes + shift.bufferMinutes;

    for (let cursor = startMin; cursor + shift.slotMinutes <= endMin; cursor += step) {
      const sTime = minutesToTime(cursor);
      const eTime = minutesToTime(cursor + shift.slotMinutes);
      const activeConflicts = appointments.filter(
        (a) =>
          a.docCd === shift.docCd &&
          a.date === date &&
          ACTIVE_STATUSES.has(a.status) &&
          hasTimeOverlap(sTime, eTime, a.startTime, a.endTime)
      ).length;

      let available = shift.active && !blocked && activeConflicts <= shift.maxOverbook;
      let conflictReason: AvailableSlot["conflictReason"];
      if (!shift.active) {
        available = false;
        conflictReason = "paused";
      } else if (blocked) {
        available = false;
        conflictReason = "exception";
      } else if (activeConflicts > shift.maxOverbook) {
        available = false;
        conflictReason = "booked";
      }

      slots.push({
        shiftId: shift.id,
        docCd: shift.docCd,
        depCd: shift.depCd,
        date,
        startTime: sTime,
        endTime: eTime,
        roomLabel: shift.roomLabel,
        available,
        conflictReason,
      });
    }
  }

  return slots;
}

/**
 * Seeds real DoctorShift records strictly from live published doctor scheduleRows,
 * and creates realistic mock appointments inside those shifts for the next 7 days.
 */
export function seedInitialSchedulingState(
  doctors: Doctor[],
  departments: Department[],
  baseIsoDate?: string
): SchedulingState {
  const today = baseIsoDate ?? formatIsoDate(new Date());
  const firstDeptByDoc = new Map<number, number>();
  for (const dept of departments) {
    for (const cd of dept.linkedDocCds ?? []) {
      if (!firstDeptByDoc.has(cd)) firstDeptByDoc.set(cd, dept.depCd);
    }
  }

  const shifts: DoctorShift[] = [];
  for (const doc of doctors) {
    const rows = doc.scheduleRows.en.slice(1);
    const depCd = firstDeptByDoc.get(doc.docCd) ?? null;
    rows.forEach((row, idx) => {
      const dayKey = (row[0] ?? "").trim().toLowerCase();
      const weekday = WEEKDAY_MAP[dayKey];
      const startTime = parseClockTo24h(row[1] ?? "");
      const endTime = parseClockTo24h(row[2] ?? "");
      if (weekday === undefined || !startTime || !endTime) return;
      if (timeToMinutes(endTime) <= timeToMinutes(startTime)) return;
      const roomNum = 100 + ((doc.docCd + idx) % 38);
      shifts.push({
        id: `sh-${doc.docCd}-${weekday}-${idx}`,
        docCd: doc.docCd,
        depCd,
        weekday,
        startTime,
        endTime,
        slotMinutes: 20,
        bufferMinutes: 0,
        roomLabel: `Clinic ${roomNum}`,
        maxOverbook: 0,
        active: true,
      });
    });
  }

  const appointments: Appointment[] = [];
  const nowUtc = new Date().toISOString();
  const statusCycle: AppointmentStatus[] = [
    "confirmed",
    "pending",
    "checked_in",
    "confirmed",
    "completed",
    "cancelled",
  ];

  // Seed up to 48 deterministic mock appointments strictly within real doctor shifts
  let counter = 0;
  for (let offset = 0; offset < 7 && appointments.length < 48; offset++) {
    const date = addDays(today, offset);
    const weekday = isoWeekday(date);
    const dayShifts = shifts.filter((s) => s.weekday === weekday);
    for (let i = 0; i < dayShifts.length && appointments.length < 48; i += 4) {
      const sh = dayShifts[i];
      const startMin = timeToMinutes(sh.startTime) + ((counter % 2) * sh.slotMinutes);
      if (startMin + sh.slotMinutes > timeToMinutes(sh.endTime)) continue;
      const patient = MOCK_PATIENTS[counter % MOCK_PATIENTS.length];
      const status = offset === 0 ? statusCycle[counter % 4] : counter % 5 === 0 ? "pending" : "confirmed";
      appointments.push({
        id: `apt-seed-${counter + 1}`,
        referenceCode: makeReferenceCode(date, 100 + counter * 17),
        docCd: sh.docCd,
        depCd: sh.depCd,
        shiftId: sh.id,
        date,
        startTime: minutesToTime(startMin),
        endTime: minutesToTime(startMin + sh.slotMinutes),
        patientName: patient.name,
        patientPhone: patient.phone,
        notes: offset === 0 && counter % 3 === 0 ? "Follow-up consultation" : "",
        status,
        source: counter % 3 === 0 ? "web" : counter % 3 === 1 ? "phone" : "walk_in",
        createdAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
      });
      counter++;
    }
  }

  return {
    version: 1,
    shifts,
    exceptions: [],
    appointments,
    auditLog: [
      {
        id: "aud-init",
        atUtc: nowUtc,
        action: "seed_initialized",
        entityId: "system",
        summary: `Initialized ${shifts.length} shifts and ${appointments.length} sample bookings from published doctor hours.`,
      },
    ],
  };
}
