import type {
  Contractor,
  Department,
  DepartmentType,
  Doctor,
  DoctorDepartmentMembership,
  OrgNode,
  OrgPosition,
  SiteContent,
} from "./types";

/**
 * Hexagonal repository port for Al Salam Hospital domain data.
 * Phase 1 uses static JSON adapters (src/infrastructure/data/repository.ts).
 * Phase 2 swaps in a Neon Postgres + Drizzle adapter (src/infrastructure/db/).
 */
export interface HospitalRepository {
  getSiteContent(): SiteContent;
  listDepartments(type?: DepartmentType): Department[];
  getDepartment(depCd: number): Department | null;
  listDoctors(options?: {
    query?: string;
    depGrp?: number;
    deepOnly?: boolean;
  }): Doctor[];
  getDoctor(docCd: number): Doctor | null;
  listDoctorDepartments(docCd: number): DoctorDepartmentMembership[];
  listOrgPositions(): OrgPosition[];
  getOrgTree(): OrgNode[];
  getDoctorOrgPositions(docCd: number): OrgPosition[];
  listContractors(query?: string): Contractor[];
}
