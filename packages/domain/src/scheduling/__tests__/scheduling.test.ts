import { describe, expect, it } from "vitest";
import {
  buildAppointmentIcs,
  buildSlotsForDate,
  jsonHospitalRepository,
  parseClockTo24h,
  seedInitialSchedulingState,
} from "../../index";

describe("scheduling engine", () => {
  it("parses real 12-hour clinic times into 24-hour HH:mm", () => {
    expect(parseClockTo24h("9:00 AM")).toBe("09:00");
    expect(parseClockTo24h("12:00 PM")).toBe("12:00");
    expect(parseClockTo24h("12:30 AM")).toBe("00:30");
    expect(parseClockTo24h("6:30 PM")).toBe("18:30");
  });

  it("seeds real shifts and non-conflicting sample appointments from published doctors", () => {
    const doctors = jsonHospitalRepository.listDoctors();
    const departments = jsonHospitalRepository.listDepartments();
    const state = seedInitialSchedulingState(doctors, departments, "2026-12-29");
    expect(state.shifts.length).toBeGreaterThan(250);
    expect(state.appointments.length).toBeGreaterThan(20);
    expect(state.appointments.every((a) => a.referenceCode.startsWith("ALS-"))).toBe(true);

    const firstApt = state.appointments[0];
    const slots = buildSlotsForDate(
      firstApt.date,
      state.shifts,
      state.exceptions,
      state.appointments,
      firstApt.docCd
    );
    const matchingSlot = slots.find((s) => s.startTime === firstApt.startTime);
    expect(matchingSlot).toBeDefined();
    expect(matchingSlot?.available).toBe(false);
    expect(matchingSlot?.conflictReason).toBe("booked");
  });

  it("blocks slots when a doctor exception exists and emits valid .ics output", () => {
    const doctors = jsonHospitalRepository.listDoctors();
    const departments = jsonHospitalRepository.listDepartments();
    const state = seedInitialSchedulingState(doctors, departments, "2026-12-29");
    const sampleShift = state.shifts[0];
    const date = "2026-12-30"; // Wednesday
    const wedShift = state.shifts.find((s) => s.weekday === 3) ?? sampleShift;
    const blocked = buildSlotsForDate(
      date,
      [wedShift],
      [{ id: "e1", docCd: wedShift.docCd, date, type: "vacation", reason: "Annual leave" }],
      [],
      wedShift.docCd
    );
    expect(blocked.length).toBeGreaterThan(0);
    expect(blocked.every((s) => !s.available && s.conflictReason === "exception")).toBe(true);

    const ics = buildAppointmentIcs({
      appointment: state.appointments[0],
      doctorName: "Dr. Test",
      departmentName: "Cardiology",
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("TZID=Africa/Cairo");
    expect(ics).toContain("END:VCALENDAR");
  });
});
