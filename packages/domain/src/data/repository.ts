import type { HospitalRepository } from "../ports";
import type {
  Contractor,
  Department,
  DepartmentSummary,
  DepartmentType,
  Doctor,
  DoctorCardSummary,
  DoctorDeepProfile,
  DoctorDepartmentMembership,
  DoctorIndexEntry,
  OrgNode,
  OrgPosition,
  SiteContent,
} from "../types";
import contractorsRaw from "./contractors.json";
import departmentsRaw from "./departments.json";
import doctorDeptsRaw from "./doctor-departments.json";
import doctorsDeepRaw from "./doctors-deep.json";
import doctorsIndexRaw from "./doctors-index.json";
import orgSeedRaw from "./org-structure.seed.json";
import siteRaw from "./site.json";

const site = siteRaw as SiteContent;
const departments = departmentsRaw as Department[];
const contractors = contractorsRaw as Contractor[];
const doctorsIndex = doctorsIndexRaw as DoctorIndexEntry[];
const doctorsDeep = doctorsDeepRaw as DoctorDeepProfile[];
const doctorDeptEdges = doctorDeptsRaw as DoctorDepartmentMembership[];
const orgPositions = orgSeedRaw as OrgPosition[];

const deepById = new Map<number, DoctorDeepProfile>(
  doctorsDeep.map((entry) => [entry.docCd, entry])
);
const indexById = new Map<number, DoctorIndexEntry>(
  doctorsIndex.map((entry) => [entry.docCd, entry])
);
const deptById = new Map<number, Department>(
  departments.map((entry) => [entry.depCd, entry])
);

function hydrateDoctor(entry: DoctorIndexEntry): Doctor {
  const deep = deepById.get(entry.docCd);
  return {
    ...entry,
    credentials: deep?.credentials ?? entry.credentials,
    isDeepScraped: Boolean(deep),
    pinned: Boolean(deep?.pinned),
    bioLines: deep?.bioLines ?? { en: [], ar: [] },
    structuredBio: deep?.structuredBio,
    scheduleRows: deep?.scheduleRows ?? { en: [], ar: [] },
  };
}

function summarizeDoctor(entry: DoctorIndexEntry): DoctorCardSummary {
  const deep = deepById.get(entry.docCd);
  return {
    docCd: entry.docCd,
    name: entry.name,
    title: entry.title,
    imageUrl: entry.imageUrl,
    hasRealPhoto: entry.hasRealPhoto,
    depGrp: entry.depGrp,
    credentials: deep?.credentials ?? entry.credentials,
    hasSchedule: Boolean(deep && deep.scheduleRows.en.length > 1),
  };
}

function summarizeDepartment(dept: Department): DepartmentSummary {
  return {
    depCd: dept.depCd,
    type: dept.type,
    imageUrl: dept.imageUrl,
    title: dept.title,
    summary: dept.summary,
    linkedDocCount: dept.linkedDocCds?.length ?? 0,
  };
}

export const jsonHospitalRepository: HospitalRepository = {
  getSiteContent(): SiteContent {
    return site;
  },

  listDepartments(type?: DepartmentType): Department[] {
    return type ? departments.filter((d) => d.type === type) : departments;
  },

  listDepartmentSummaries(type?: DepartmentType): DepartmentSummary[] {
    return this.listDepartments(type).map(summarizeDepartment);
  },

  getDepartment(depCd: number): Department | null {
    return deptById.get(depCd) ?? null;
  },

  listDepartmentDoctors(depCd: number): Doctor[] {
    const ids = new Set(
      doctorDeptEdges.filter((e) => e.depCd === depCd).map((e) => e.docCd)
    );
    return doctorsIndex
      .filter((d) => ids.has(d.docCd))
      .map(hydrateDoctor);
  },

  listDepartmentDoctorSummaries(depCd: number): DoctorCardSummary[] {
    const ids = new Set(
      doctorDeptEdges.filter((e) => e.depCd === depCd).map((e) => e.docCd)
    );
    return doctorsIndex
      .filter((d) => ids.has(d.docCd))
      .map(summarizeDoctor);
  },

  listDoctors(options): Doctor[] {
    const q = options?.query?.trim().toLowerCase() ?? "";
    return doctorsIndex
      .filter((d) => {
        if (options?.depGrp !== undefined && !d.depGrp.includes(options.depGrp)) {
          return false;
        }
        if (options?.rank && d.credentials?.academicRank !== options.rank) {
          return false;
        }
        if (options?.deepOnly && !deepById.has(d.docCd)) {
          return false;
        }
        if (!q) return true;
        return (
          d.name.en.toLowerCase().includes(q) ||
          d.name.ar.toLowerCase().includes(q) ||
          (d.name.fr?.toLowerCase().includes(q) ?? false) ||
          d.title.en.toLowerCase().includes(q) ||
          d.title.ar.toLowerCase().includes(q) ||
          (d.title.fr?.toLowerCase().includes(q) ?? false) ||
          (d.credentials?.university.toLowerCase().includes(q) ?? false)
        );
      })
      .map(hydrateDoctor);
  },

  listDoctorSummaries(options): DoctorCardSummary[] {
    return this.listDoctors(options).map((doc) => ({
      docCd: doc.docCd,
      name: doc.name,
      title: doc.title,
      imageUrl: doc.imageUrl,
      hasRealPhoto: doc.hasRealPhoto,
      depGrp: doc.depGrp,
      credentials: doc.credentials,
      hasSchedule: doc.scheduleRows.en.length > 1,
    }));
  },

  getDoctor(docCd: number): Doctor | null {
    const entry = indexById.get(docCd);
    return entry ? hydrateDoctor(entry) : null;
  },

  listDoctorDepartments(docCd: number): DoctorDepartmentMembership[] {
    return doctorDeptEdges.filter((e) => e.docCd === docCd);
  },

  listDoctorDepartmentEntities(docCd: number): Department[] {
    const seen = new Set<number>();
    const out: Department[] = [];
    for (const e of doctorDeptEdges) {
      if (e.docCd === docCd && !seen.has(e.depCd)) {
        const dept = deptById.get(e.depCd);
        if (dept) {
          seen.add(e.depCd);
          out.push(dept);
        }
      }
    }
    return out;
  },

  listOrgPositions(): OrgPosition[] {
    return [...orgPositions].sort((a, b) => a.level - b.level || a.rankOrder - b.rankOrder);
  },

  getOrgTree(): OrgNode[] {
    const nodeMap = new Map<string, OrgNode>();
    for (const pos of this.listOrgPositions()) {
      nodeMap.set(pos.id, {
        ...pos,
        holder: pos.holderDocCd !== null ? (indexById.get(pos.holderDocCd) ?? null) : null,
        children: [],
      });
    }
    const roots: OrgNode[] = [];
    for (const node of nodeMap.values()) {
      if (node.parentPositionId && nodeMap.has(node.parentPositionId)) {
        nodeMap.get(node.parentPositionId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  },

  getDoctorOrgPositions(docCd: number): OrgPosition[] {
    return orgPositions.filter((pos) => pos.holderDocCd === docCd);
  },

  listContractors(query?: string): Contractor[] {
    const q = query?.trim().toLowerCase() ?? "";
    if (!q) return contractors;
    return contractors.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        c.name.ar.toLowerCase().includes(q) ||
        (c.name.fr?.toLowerCase().includes(q) ?? false)
    );
  },
};
