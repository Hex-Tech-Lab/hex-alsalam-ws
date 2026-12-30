"use client";

import "temporal-polyfill/global";
import "@schedule-x/theme-default/dist/index.css";

import { useEffect, useMemo, useState } from "react";
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from "@schedule-x/calendar";
import { createDragAndDropPlugin } from "@schedule-x/drag-and-drop";
import { createEventModalPlugin } from "@schedule-x/event-modal";
import { createEventsServicePlugin } from "@schedule-x/events-service";
import { ScheduleXCalendar, useNextCalendarApp } from "@schedule-x/react";
import { arEG, enUS, frFR, mergeLocales, translations } from "@schedule-x/translations";
import type { Department, Doctor } from "@hex-alsalam/domain/types";
import type { Appointment, DoctorShift } from "@hex-alsalam/domain/scheduling";
import { addDays, formatIsoDate, isoWeekday } from "@hex-alsalam/domain/scheduling";

interface ScheduleXBoardProps {
  appointments: Appointment[];
  shifts: DoctorShift[];
  doctorsById: Map<number, Doctor>;
  deptsById: Map<number, Department>;
  onReschedule: (
    appointmentId: string,
    newDate: string,
    newStartTime: string,
    newEndTime: string
  ) => void;
  showOpenShifts?: boolean;
}

function toZdt(date: string, time: string): Temporal.ZonedDateTime {
  return Temporal.ZonedDateTime.from(`${date}T${time}:00[Africa/Cairo]`);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function zdtDate(v: Temporal.ZonedDateTime | Temporal.PlainDate): string {
  return `${v.year}-${pad2(v.month)}-${pad2(v.day)}`;
}

function zdtTime(v: Temporal.ZonedDateTime | Temporal.PlainDate): string {
  if ("hour" in v) return `${pad2(v.hour)}:${pad2(v.minute)}`;
  return "09:00";
}

function useHtmlDark(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return dark;
}

export function ScheduleXBoard({
  appointments,
  shifts,
  doctorsById,
  deptsById,
  onReschedule,
  showOpenShifts = true,
}: ScheduleXBoardProps) {
  const isDark = useHtmlDark();
  const eventsService = useMemo(() => createEventsServicePlugin(), []);
  const dndPlugin = useMemo(() => createDragAndDropPlugin(15), []);
  const modalPlugin = useMemo(() => createEventModalPlugin(), []);

  const sxEvents = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      description: string;
      location: string;
      start: Temporal.ZonedDateTime;
      end: Temporal.ZonedDateTime;
      calendarId: string;
    }> = appointments.map((apt) => {
      const doc = doctorsById.get(apt.docCd);
      const dept = apt.depCd !== null ? deptsById.get(apt.depCd) : undefined;
      return {
        id: apt.id,
        title: `${apt.patientName} · ${doc?.name.en ?? `#${apt.docCd}`}`,
        description: `${apt.referenceCode} (${apt.status.replace("_", " ")}) — ${dept?.title.en ?? "Clinic"} · ${apt.patientPhone}${apt.notes ? ` · ${apt.notes}` : ""}`,
        location: dept?.title.en ?? "Outpatient Clinic",
        start: toZdt(apt.date, apt.startTime),
        end: toZdt(apt.date, apt.endTime),
        calendarId: apt.status,
      };
    });

    if (showOpenShifts) {
      const today = formatIsoDate(new Date());
      // Render upcoming 14 days of active doctor shift windows (capped to keep board fast)
      const limitedShifts = shifts.filter((s) => s.active).slice(0, 24);
      for (let offset = 0; offset < 14; offset++) {
        const d = addDays(today, offset);
        const wd = isoWeekday(d);
        for (const sh of limitedShifts) {
          if (sh.weekday !== wd) continue;
          const doc = doctorsById.get(sh.docCd);
          list.push({
            id: `shift-bg-${sh.id}-${d}`,
            title: `Shift: ${doc?.name.en ?? `#${sh.docCd}`}`,
            description: `${sh.roomLabel} · ${sh.slotMinutes}m slots (${sh.startTime}–${sh.endTime})`,
            location: sh.roomLabel,
            start: toZdt(d, sh.startTime),
            end: toZdt(d, sh.endTime),
            calendarId: "shift_open",
          });
        }
      }
    }

    return list;
  }, [appointments, shifts, doctorsById, deptsById, showOpenShifts]);

  const calendar = useNextCalendarApp(
    {
      views: [createViewWeek(), createViewDay(), createViewMonthGrid(), createViewMonthAgenda()],
      defaultView: "week",
      locale: "en-US",
      firstDayOfWeek: 6, // Saturday (Egyptian hospital week)
      timezone: "Africa/Cairo",
      isDark,
      dayBoundaries: { start: "08:00", end: "23:00" },
      translations: mergeLocales(translations, { enUS, arEG, frFR }),
      calendars: {
        confirmed: {
          colorName: "confirmed",
          lightColors: { main: "#0f766e", container: "#ccfbf1", onContainer: "#042f2e" },
          darkColors: { main: "#2dd4bf", container: "#115e59", onContainer: "#ccfbf1" },
        },
        pending: {
          colorName: "pending",
          lightColors: { main: "#b45309", container: "#fef3c7", onContainer: "#451a03" },
          darkColors: { main: "#fbbf24", container: "#78350f", onContainer: "#fef3c7" },
        },
        checked_in: {
          colorName: "checked_in",
          lightColors: { main: "#0369a1", container: "#e0f2fe", onContainer: "#082f49" },
          darkColors: { main: "#38bdf8", container: "#0c4a6e", onContainer: "#e0f2fe" },
        },
        completed: {
          colorName: "completed",
          lightColors: { main: "#475569", container: "#e2e8f0", onContainer: "#0f172a" },
          darkColors: { main: "#94a3b8", container: "#1e293b", onContainer: "#e2e8f0" },
        },
        cancelled: {
          colorName: "cancelled",
          lightColors: { main: "#be123c", container: "#ffe4e6", onContainer: "#4c0519" },
          darkColors: { main: "#fb7185", container: "#881337", onContainer: "#ffe4e6" },
        },
        no_show: {
          colorName: "no_show",
          lightColors: { main: "#6d28d9", container: "#ede9fe", onContainer: "#2e1065" },
          darkColors: { main: "#a78bfa", container: "#4c1d95", onContainer: "#ede9fe" },
        },
        shift_open: {
          colorName: "shift_open",
          lightColors: { main: "#64748b", container: "#f1f5f9", onContainer: "#334155" },
          darkColors: { main: "#475569", container: "#132236", onContainer: "#cbd5e1" },
        },
      },
      events: sxEvents,
      callbacks: {
        onEventUpdate(updatedEvent) {
          const id = String(updatedEvent.id);
          if (id.startsWith("shift-bg-")) return;
          onReschedule(
            id,
            zdtDate(updatedEvent.start),
            zdtTime(updatedEvent.start),
            zdtTime(updatedEvent.end)
          );
        },
      },
    },
    [eventsService, dndPlugin, modalPlugin]
  );

  useEffect(() => {
    eventsService.set(sxEvents);
  }, [eventsService, sxEvents]);

  useEffect(() => {
    if (calendar) {
      calendar.setTheme(isDark ? "dark" : "light");
    }
  }, [calendar, isDark]);

  return (
    <div className="sx-alsalam-wrap overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0f1d2e]">
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
}
