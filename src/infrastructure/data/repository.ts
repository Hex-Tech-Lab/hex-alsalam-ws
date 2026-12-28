import type { HospitalRepository } from "@/domain/ports";
import type {
  Contractor,
  Department,
  DepartmentType,
  Doctor,
  DoctorDeepProfile,
  DoctorDepartmentMembership,
  DoctorIndexEntry,
  OrgNode,
  OrgPosition,
  SiteContent,
} from "@/domain/types";
import contractorsRaw from "./contractors.json";
import departmentsRaw from "./departments.json";
import doctorsDeepRaw from "./doctors-deep.json";
import doctorsIndexRaw from "./doctors-index.json";
import orgSeedRaw from "./org-structure.seed.json";
import siteRaw from "./site.json";

const site = siteRaw as SiteContent;
const departments = departmentsRaw as Department[];
const contractors = contractorsRaw as Contractor[];
const doctorsIndex = doctorsIndexRaw as DoctorIndexEntry[];
const doctorsDeep = doctorsDeepRaw as DoctorDeepProfile[];
const orgPositions = orgSeedRaw as OrgPosition[];

const deepById = new Map<number, DoctorDeepProfile>(
  doctorsDeep.map((entry) => [entry.docCd, entry])
);
const indexById = new Map<number, DoctorIndexEntry>(
  doctorsIndex.map((entry) => [entry.docCd, entry])
);

function hydrateDoctor(entry: DoctorIndexEntry): Doctor {
  const deep = deepById.get(entry.docCd);
  return {
    ...entry,
    isDeepScraped: Boolean(deep),
    pinned: Boolean(deep?.pinned),
    bioLines: deep?.bioLines ?? { en: [], ar: [] },
    scheduleRows: deep?.scheduleRows ?? { en: [], ar: [] },
  };
}

/**
 * Phase 1 JSON repository adapter implementing HospitalRepository.
 * Phase 2 replaces this with a Neon Postgres + Drizzle adapter with zero UI changes.
 */
export const jsonHospitalRepository: HospitalRepository = {
  getSiteContent(): SiteContent {
    return site;
  },

  listDepartments(type?: DepartmentType): Department[] {
    return type ? departments.filter((d) => d.type === type) : departments;
  },

  getDepartment(depCd: number): Department | null {
    return departments.find((d) => d.depCd === depCd) ?? null;
  },

  listDoctors(options): Doctor[] {
    const q = options?.query?.trim().toLowerCase() ?? "";
    return doctorsIndex
      .filter((d) => {
        if (options?.depGrp !== undefined && !d.depGrp.includes(options.depGrp)) {
          return false;
        }
        if (options?.deepOnly && !deepById.has(d.docCd)) {
          return false;
        }
        if (!q) return true;
        return (
          d.name.en.toLowerCase().includes(q) ||
          d.name.ar.toLowerCase().includes(q) ||
          d.title.en.toLowerCase().includes(q) ||
          d.title.ar.toLowerCase().includes(q)
        );
      })
      .map(hydrateDoctor);
  },

  getDoctor(docCd: number): Doctor | null {
    const entry = indexById.get(docCd);
    return entry ? hydrateDoctor(entry) : null;
  },

  listDoctorDepartments(_docCd: number): DoctorDepartmentMembership[] {
    // Live Doctor_One HTML does not carry Dep_Cd links; populated in Phase 2 / second scrape.
    void _docCd;
    return [];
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
      (c) => c.name.en.toLowerCase().includes(q) || c.name.ar.toLowerCase().includes(q)
    );
  },
};
