import { z } from "zod";

export const WeekdaySchema = z.number().int().min(0).max(6); // 0 = Sunday .. 6 = Saturday

export const TimeStringSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour HH:mm format");

export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format");

export const SlotMinutesSchema = z.union([
  z.literal(15),
  z.literal(20),
  z.literal(30),
  z.literal(45),
  z.literal(60),
]);

export const AppointmentStatusSchema = z.enum([
  "pending",
  "confirmed",
  "checked_in",
  "completed",
  "cancelled",
  "no_show",
]);

export const BookingSourceSchema = z.enum(["web", "phone", "walk_in"]);

export const ExceptionTypeSchema = z.enum([
  "vacation",
  "conference",
  "holiday",
  "closure",
]);

export const DoctorShiftSchema = z
  .object({
    id: z.string().min(1),
    docCd: z.number().int().nonnegative(),
    depCd: z.number().int().nonnegative().nullable(),
    weekday: WeekdaySchema,
    startTime: TimeStringSchema,
    endTime: TimeStringSchema,
    slotMinutes: SlotMinutesSchema.default(20),
    bufferMinutes: z.number().int().min(0).max(30).default(0),
    roomLabel: z.string().trim().min(1).max(40).default("Outpatient Clinic"),
    maxOverbook: z.number().int().min(0).max(5).default(0),
    active: z.boolean().default(true),
  })
  .refine((v) => v.endTime > v.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const ScheduleExceptionSchema = z.object({
  id: z.string().min(1),
  docCd: z.number().int().nonnegative(),
  date: IsoDateSchema,
  type: ExceptionTypeSchema,
  reason: z.string().trim().min(2).max(160),
});

export const AppointmentSchema = z.object({
  id: z.string().min(1),
  referenceCode: z.string().min(4),
  docCd: z.number().int().nonnegative(),
  depCd: z.number().int().nonnegative().nullable(),
  shiftId: z.string().nullable(),
  date: IsoDateSchema,
  startTime: TimeStringSchema,
  endTime: TimeStringSchema,
  patientName: z.string().trim().min(2).max(120),
  patientPhone: z.string().trim().min(6).max(32),
  notes: z.string().trim().max(400).default(""),
  status: AppointmentStatusSchema,
  source: BookingSourceSchema,
  createdAtUtc: z.string(),
  updatedAtUtc: z.string(),
});

export const CreateBookingInputSchema = z.object({
  docCd: z.number().int().nonnegative(),
  depCd: z.number().int().nonnegative().nullable(),
  shiftId: z.string().nullable(),
  date: IsoDateSchema,
  startTime: TimeStringSchema,
  endTime: TimeStringSchema,
  patientName: z.string().trim().min(2, "Enter patient full name").max(120),
  patientPhone: z.string().trim().min(7, "Enter a valid phone number").max(32),
  notes: z.string().trim().max(400).optional(),
  source: BookingSourceSchema.default("walk_in"),
});

export const AuditEntrySchema = z.object({
  id: z.string(),
  atUtc: z.string(),
  action: z.string(),
  entityId: z.string(),
  summary: z.string(),
});

export const SchedulingStateSchema = z.object({
  version: z.literal(1),
  shifts: z.array(DoctorShiftSchema),
  exceptions: z.array(ScheduleExceptionSchema),
  appointments: z.array(AppointmentSchema),
  auditLog: z.array(AuditEntrySchema),
});

export type AppointmentStatus = z.infer<typeof AppointmentStatusSchema>;
export type BookingSource = z.infer<typeof BookingSourceSchema>;
export type ExceptionType = z.infer<typeof ExceptionTypeSchema>;
export type DoctorShift = z.infer<typeof DoctorShiftSchema>;
export type ScheduleException = z.infer<typeof ScheduleExceptionSchema>;
export type Appointment = z.infer<typeof AppointmentSchema>;
export type CreateBookingInput = z.infer<typeof CreateBookingInputSchema>;
export type AuditEntry = z.infer<typeof AuditEntrySchema>;
export type SchedulingState = z.infer<typeof SchedulingStateSchema>;

export interface AvailableSlot {
  shiftId: string;
  docCd: number;
  depCd: number | null;
  date: string;
  startTime: string;
  endTime: string;
  roomLabel: string;
  available: boolean;
  conflictReason?: "booked" | "exception" | "paused";
}
