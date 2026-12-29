import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Neon Postgres + Drizzle schema (Phase 2 persistence target).
 * Guarantees twofold doctor placement + academic degree/rank tracking:
 *   1. Many-to-many Departments/Clinics/Services (doctor_departments)
 *   2. Self-referencing Org Structure tree (org_positions.parent_position_id)
 *   3. Structured academicRank, academicDegree, university, displayPrefix
 */

export const departmentTypeEnum = pgEnum("department_type", ["clinic", "service"]);

export const provenanceEnum = pgEnum("data_provenance", [
  "live_site_extracted",
  "founder_provided",
  "inferred_pending_confirmation",
]);

export const academicRankEnum = pgEnum("academic_rank", [
  "professor_emeritus",
  "professor",
  "assistant_professor",
  "lecturer",
  "consultant",
  "specialist",
  "therapist",
  "physician",
]);

export const academicDegreeEnum = pgEnum("academic_degree", [
  "MD_PhD",
  "Fellowship",
  "Board",
  "MSc",
  "Unspecified",
]);

export const departments = pgTable("departments", {
  depCd: integer("dep_cd").primaryKey(),
  type: departmentTypeEnum("type").notNull(),
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  titleFr: text("title_fr"),
  summaryEn: text("summary_en").notNull().default(""),
  summaryAr: text("summary_ar").notNull().default(""),
  summaryFr: text("summary_fr"),
  descriptionEn: jsonb("description_en").$type<string[]>().notNull().default([]),
  descriptionAr: jsonb("description_ar").$type<string[]>().notNull().default([]),
  descriptionFr: jsonb("description_fr").$type<string[]>(),
  imageUrl: text("image_url").notNull().default(""),
  sourceUrlEn: text("source_url_en").notNull(),
  sourceUrlAr: text("source_url_ar").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const doctors = pgTable("doctors", {
  docCd: integer("doc_cd").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  nameFr: text("name_fr"),
  titleEn: text("title_en").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  titleFr: text("title_fr"),
  academicRank: academicRankEnum("academic_rank").notNull().default("physician"),
  academicDegree: academicDegreeEnum("academic_degree").notNull().default("Unspecified"),
  university: text("university").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  hasRealPhoto: boolean("has_real_photo").notNull().default(false),
  depGrp: jsonb("dep_grp").$type<number[]>().notNull().default([]),
  bioLinesEn: jsonb("bio_lines_en").$type<string[]>().notNull().default([]),
  bioLinesAr: jsonb("bio_lines_ar").$type<string[]>().notNull().default([]),
  bioLinesFr: jsonb("bio_lines_fr").$type<string[]>(),
  scheduleRowsEn: jsonb("schedule_rows_en").$type<string[][]>().notNull().default([]),
  scheduleRowsAr: jsonb("schedule_rows_ar").$type<string[][]>().notNull().default([]),
  scheduleRowsFr: jsonb("schedule_rows_fr").$type<string[][]>(),
  isDeepScraped: boolean("is_deep_scraped").notNull().default(false),
  sourceUrlEn: text("source_url_en").notNull(),
  sourceUrlAr: text("source_url_ar").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Placement 1: Doctors <-> Departments / Clinics / Services (many-to-many). */
export const doctorDepartments = pgTable(
  "doctor_departments",
  {
    docCd: integer("doc_cd")
      .notNull()
      .references(() => doctors.docCd, { onDelete: "cascade" }),
    depCd: integer("dep_cd")
      .notNull()
      .references(() => departments.depCd, { onDelete: "cascade" }),
    roleEn: text("role_en").notNull().default("Attending Physician"),
    roleAr: text("role_ar").notNull().default("طبيب بالقسم"),
    roleFr: text("role_fr"),
    isPrimary: boolean("is_primary").notNull().default(false),
    provenance: provenanceEnum("provenance").notNull().default("live_site_extracted"),
  },
  (t) => [primaryKey({ columns: [t.docCd, t.depCd] })]
);

/** Placement 2: Hospital Org Structure tree (supports recursive CTE queries). */
export const orgPositions = pgTable(
  "org_positions",
  {
    id: text("id").primaryKey(),
    parentPositionId: text("parent_position_id"),
    level: integer("level").notNull().default(0),
    rankOrder: integer("rank_order").notNull().default(0),
    unitEn: text("unit_en").notNull(),
    unitAr: text("unit_ar").notNull(),
    unitFr: text("unit_fr"),
    titleEn: text("title_en").notNull(),
    titleAr: text("title_ar").notNull(),
    titleFr: text("title_fr"),
    holderDocCd: integer("holder_doc_cd").references(() => doctors.docCd, {
      onDelete: "set null",
    }),
    isMedicalDirector: boolean("is_medical_director").notNull().default(false),
    provenance: provenanceEnum("provenance").notNull().default("inferred_pending_confirmation"),
    note: text("note"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("org_positions_holder_rank_idx").on(t.id, t.rankOrder)]
);

export const contractors = pgTable("contractors", {
  slug: text("slug").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  nameFr: text("name_fr"),
  logoUrl: text("logo_url").notNull(),
});

/** Phase 2 Scheduling Engine (Option A: Neon Postgres + Upstash Redis/QStash). */
export const appointmentStatusEnum = pgEnum("appointment_status", [
  "pending",
  "confirmed",
  "checked_in",
  "completed",
  "cancelled",
  "no_show",
]);

export const bookingSourceEnum = pgEnum("booking_source", ["web", "phone", "walk_in"]);

export const scheduleExceptionTypeEnum = pgEnum("schedule_exception_type", [
  "vacation",
  "conference",
  "holiday",
  "closure",
]);

export const doctorSchedules = pgTable("doctor_schedules", {
  id: text("id").primaryKey(),
  docCd: integer("doc_cd")
    .notNull()
    .references(() => doctors.docCd, { onDelete: "cascade" }),
  depCd: integer("dep_cd").references(() => departments.depCd, { onDelete: "set null" }),
  weekday: integer("weekday").notNull(), // 0 = Sun .. 6 = Sat
  startTime: text("start_time").notNull(), // HH:mm Africa/Cairo
  endTime: text("end_time").notNull(),
  slotMinutes: integer("slot_minutes").notNull().default(20),
  bufferMinutes: integer("buffer_minutes").notNull().default(0),
  roomLabel: text("room_label").notNull().default("Outpatient Clinic"),
  maxOverbook: integer("max_overbook").notNull().default(0),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scheduleExceptions = pgTable("schedule_exceptions", {
  id: text("id").primaryKey(),
  docCd: integer("doc_cd")
    .notNull()
    .references(() => doctors.docCd, { onDelete: "cascade" }),
  date: text("date").notNull(), // YYYY-MM-DD
  type: scheduleExceptionTypeEnum("type").notNull(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appointments = pgTable(
  "appointments",
  {
    id: text("id").primaryKey(),
    referenceCode: text("reference_code").notNull().unique(),
    docCd: integer("doc_cd")
      .notNull()
      .references(() => doctors.docCd, { onDelete: "restrict" }),
    depCd: integer("dep_cd").references(() => departments.depCd, { onDelete: "set null" }),
    shiftId: text("shift_id").references(() => doctorSchedules.id, { onDelete: "set null" }),
    date: text("date").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    patientName: text("patient_name").notNull(),
    patientPhone: text("patient_phone").notNull(),
    notes: text("notes").notNull().default(""),
    status: appointmentStatusEnum("status").notNull().default("pending"),
    source: bookingSourceEnum("source").notNull().default("web"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("appointments_active_slot_idx").on(t.docCd, t.date, t.startTime)]
);

export const bookingAuditLog = pgTable("booking_audit_log", {
  id: text("id").primaryKey(),
  appointmentId: text("appointment_id").references(() => appointments.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  summary: text("summary").notNull(),
  atUtc: timestamp("at_utc", { withTimezone: true }).defaultNow().notNull(),
});
