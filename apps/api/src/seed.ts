import { neon } from "@neondatabase/serverless";
import { sql as dsql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@hex-alsalam/domain/schema";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { seedInitialSchedulingState } from "@hex-alsalam/domain/scheduling";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("Missing DATABASE_URL_UNPOOLED / DATABASE_URL");
  process.exit(1);
}

const db = drizzle(neon(url), { schema });

// 1. Departments (dedupe by depCd safely)
const allDepts = jsonHospitalRepository.listDepartments();
const seenDepts = new Set<number>();
const uniqueDepts = allDepts.filter((d) => {
  if (seenDepts.has(d.depCd)) return false;
  seenDepts.add(d.depCd);
  return true;
});

await db
  .insert(schema.departments)
  .values(
    uniqueDepts.map((d) => ({
      depCd: d.depCd,
      type: d.type,
      titleEn: d.title.en,
      titleAr: d.title.ar,
      titleFr: d.title.fr ?? null,
      summaryEn: d.summary.en,
      summaryAr: d.summary.ar,
      summaryFr: d.summary.fr ?? null,
      descriptionEn: d.description?.en ?? [],
      descriptionAr: d.description?.ar ?? [],
      descriptionFr: d.description?.fr ?? null,
      imageUrl: d.imageUrl,
      sourceUrlEn: d.sourceUrl.en,
      sourceUrlAr: d.sourceUrl.ar,
    }))
  )
  .onConflictDoNothing();

// 2. Doctors (all 200 with enriched bios, schedules & credentials)
const allDoctors = jsonHospitalRepository.listDoctors();
for (let i = 0; i < allDoctors.length; i += 50) {
  const chunk = allDoctors.slice(i, i + 50);
  await db
    .insert(schema.doctors)
    .values(
      chunk.map((d) => ({
        docCd: d.docCd,
        nameEn: d.name.en,
        nameAr: d.name.ar,
        nameFr: d.name.fr ?? null,
        titleEn: d.title.en,
        titleAr: d.title.ar,
        titleFr: d.title.fr ?? null,
        academicRank: d.credentials?.academicRank ?? "physician",
        academicDegree: d.credentials?.academicDegree ?? "Unspecified",
        university: d.credentials?.university ?? "",
        imageUrl: d.imageUrl,
        hasRealPhoto: d.hasRealPhoto,
        depGrp: d.depGrp,
        bioLinesEn: d.bioLines.en,
        bioLinesAr: d.bioLines.ar,
        bioLinesFr: d.bioLines.fr ?? null,
        scheduleRowsEn: d.scheduleRows.en,
        scheduleRowsAr: d.scheduleRows.ar,
        scheduleRowsFr: d.scheduleRows.fr ?? null,
        isDeepScraped: d.isDeepScraped,
        sourceUrlEn: d.sourceUrl.en,
        sourceUrlAr: d.sourceUrl.ar,
      }))
    )
    .onConflictDoUpdate({
      target: schema.doctors.docCd,
      set: {
        nameEn: dsql`excluded.name_en`,
        nameAr: dsql`excluded.name_ar`,
        nameFr: dsql`excluded.name_fr`,
        titleEn: dsql`excluded.title_en`,
        titleAr: dsql`excluded.title_ar`,
        titleFr: dsql`excluded.title_fr`,
        academicRank: dsql`excluded.academic_rank`,
        academicDegree: dsql`excluded.academic_degree`,
        university: dsql`excluded.university`,
        bioLinesEn: dsql`excluded.bio_lines_en`,
        bioLinesAr: dsql`excluded.bio_lines_ar`,
        bioLinesFr: dsql`excluded.bio_lines_fr`,
        isDeepScraped: dsql`excluded.is_deep_scraped`,
        updatedAt: dsql`now()`,
      },
    });
}

// 3. Doctor <-> Department memberships
const edges = allDoctors.flatMap((d) => jsonHospitalRepository.listDoctorDepartments(d.docCd));
const validDepts = new Set(uniqueDepts.map((d) => d.depCd));
const validDocs = new Set(allDoctors.map((d) => d.docCd));
const cleanEdges = edges.filter((e) => validDocs.has(e.docCd) && validDepts.has(e.depCd));
if (cleanEdges.length) {
  await db
    .insert(schema.doctorDepartments)
    .values(
      cleanEdges.map((e) => ({
        docCd: e.docCd,
        depCd: e.depCd,
        roleEn: e.roleInDepartment.en,
        roleAr: e.roleInDepartment.ar,
        roleFr: e.roleInDepartment.fr ?? null,
        isPrimary: e.isPrimary,
        provenance: e.provenance,
      }))
    )
    .onConflictDoUpdate({
      target: [schema.doctorDepartments.docCd, schema.doctorDepartments.depCd],
      set: {
        roleEn: dsql`excluded.role_en`,
        roleAr: dsql`excluded.role_ar`,
        roleFr: dsql`excluded.role_fr`,
        isPrimary: dsql`excluded.is_primary`,
        provenance: dsql`excluded.provenance`,
      },
    });
}

// 4. Org structure positions
const positions = jsonHospitalRepository.listOrgPositions();
if (positions.length) {
  await db
    .insert(schema.orgPositions)
    .values(
      positions.map((p) => ({
        id: p.id,
        parentPositionId: p.parentPositionId,
        level: p.level,
        rankOrder: p.rankOrder,
        unitEn: p.unit.en,
        unitAr: p.unit.ar,
        unitFr: p.unit.fr ?? null,
        titleEn: p.title.en,
        titleAr: p.title.ar,
        titleFr: p.title.fr ?? null,
        holderDocCd: p.holderDocCd && validDocs.has(p.holderDocCd) ? p.holderDocCd : null,
        isMedicalDirector: Boolean(p.isMedicalDirector),
        provenance: p.provenance,
        note: p.note ?? null,
      }))
    )
    .onConflictDoUpdate({
      target: schema.orgPositions.id,
      set: {
        parentPositionId: dsql`excluded.parent_position_id`,
        level: dsql`excluded.level`,
        rankOrder: dsql`excluded.rank_order`,
        unitEn: dsql`excluded.unit_en`,
        unitAr: dsql`excluded.unit_ar`,
        unitFr: dsql`excluded.unit_fr`,
        titleEn: dsql`excluded.title_en`,
        titleAr: dsql`excluded.title_ar`,
        titleFr: dsql`excluded.title_fr`,
        holderDocCd: dsql`excluded.holder_doc_cd`,
        isMedicalDirector: dsql`excluded.is_medical_director`,
        provenance: dsql`excluded.provenance`,
        note: dsql`excluded.note`,
        updatedAt: dsql`now()`,
      },
    });
}

// 5. Insurance contractors (all 78)
const allContractors = jsonHospitalRepository.listContractors();
await db
  .insert(schema.contractors)
  .values(
    allContractors.map((c) => ({
      slug: c.slug,
      nameEn: c.name.en,
      nameAr: c.name.ar,
      nameFr: c.name.fr ?? null,
      logoUrl: c.logoUrl,
    }))
  )
  .onConflictDoUpdate({
    target: schema.contractors.slug,
    set: {
      nameEn: dsql`excluded.name_en`,
      nameAr: dsql`excluded.name_ar`,
      nameFr: dsql`excluded.name_fr`,
      logoUrl: dsql`excluded.logo_url`,
    },
  });

// 6. Real published doctor shifts + sample appointments
const scheduling = seedInitialSchedulingState(allDoctors, uniqueDepts);
for (let i = 0; i < scheduling.shifts.length; i += 100) {
  const chunk = scheduling.shifts.slice(i, i + 100);
  await db
    .insert(schema.doctorSchedules)
    .values(
      chunk.map((s) => ({
        id: s.id,
        docCd: s.docCd,
        depCd: s.depCd && validDepts.has(s.depCd) ? s.depCd : null,
        weekday: s.weekday,
        startTime: s.startTime,
        endTime: s.endTime,
        slotMinutes: s.slotMinutes,
        bufferMinutes: s.bufferMinutes,
        roomLabel: s.roomLabel,
        maxOverbook: s.maxOverbook,
        active: s.active,
      }))
    )
    .onConflictDoNothing();
}

if (scheduling.appointments.length) {
  await db
    .insert(schema.appointments)
    .values(
      scheduling.appointments.map((a) => ({
        id: a.id,
        referenceCode: a.referenceCode,
        docCd: a.docCd,
        depCd: a.depCd && validDepts.has(a.depCd) ? a.depCd : null,
        shiftId: a.shiftId ?? null,
        date: a.date,
        startTime: a.startTime,
        endTime: a.endTime,
        patientName: a.patientName,
        patientPhone: a.patientPhone,
        notes: a.notes,
        status: a.status,
        source: a.source,
      }))
    )
    .onConflictDoNothing();
}

// Print final live row counts (zero secrets)
const sql = neon(url);
const counts = await sql`
  SELECT
    (SELECT count(*)::int FROM departments) AS departments,
    (SELECT count(*)::int FROM doctors) AS doctors,
    (SELECT count(*)::int FROM doctor_departments) AS doctor_departments,
    (SELECT count(*)::int FROM org_positions) AS org_positions,
    (SELECT count(*)::int FROM contractors) AS contractors,
    (SELECT count(*)::int FROM doctor_schedules) AS doctor_schedules,
    (SELECT count(*)::int FROM appointments) AS appointments
`;
console.log("Seed complete (idempotent). Live counts in alsalam:", counts[0]);
