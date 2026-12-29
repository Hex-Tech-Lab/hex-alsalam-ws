import type { Appointment } from "./schemas";

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\r?\n/g, "\\n");
}

function toIcsDateTime(date: string, time: string): string {
  return `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
}

/**
 * Generates an RFC 5545 `.ics` calendar file for a booked hospital appointment.
 */
export function buildAppointmentIcs(params: {
  appointment: Appointment;
  doctorName: string;
  departmentName?: string;
  hospitalAddress?: string;
}): string {
  const { appointment, doctorName, departmentName, hospitalAddress } = params;
  const dtStart = toIcsDateTime(appointment.date, appointment.startTime);
  const dtEnd = toIcsDateTime(appointment.date, appointment.endTime);
  const summary = departmentName
    ? `${doctorName} — ${departmentName}`
    : `Appointment — ${doctorName}`;
  const desc = [
    `Reference: ${appointment.referenceCode}`,
    `Patient: ${appointment.patientName}`,
    `Phone: ${appointment.patientPhone}`,
    `Status: ${appointment.status}`,
    appointment.notes ? `Notes: ${appointment.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Al Salam Hospital Mohandessin//Clinic Schedules//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@alsalamhospital.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z")}`,
    `DTSTART;TZID=Africa/Cairo:${dtStart}`,
    `DTEND;TZID=Africa/Cairo:${dtEnd}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(desc)}`,
    `LOCATION:${escapeIcs(hospitalAddress ?? "3 Syria St., El Mohandeseen, Giza, Egypt")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
