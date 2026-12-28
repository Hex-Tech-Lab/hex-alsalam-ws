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
 * Uses local JSON adapters now and swaps cleanly to Neon Postgres + Drizzle later.
 */
export interface HospitalRepository {
  getSiteContent(): SiteContent;
  listDepartments(type?: DepartmentType): Department[];
  getDepartment(depCd: number): Department | null;
  listDepartmentDoctors(depCd: number): Doctor[];
  listDoctors(options?: {
    query?: string;
    depGrp?: number;
    rank?: string;
    deepOnly?: boolean;
  }): Doctor[];
  getDoctor(docCd: number): Doctor | null;
  listDoctorDepartments(docCd: number): DoctorDepartmentMembership[];
  listDoctorDepartmentEntities(docCd: number): Department[];
  listOrgPositions(): OrgPosition[];
  getOrgTree(): OrgNode[];
  getDoctorOrgPositions(docCd: number): OrgPosition[];
  listContractors(query?: string): Contractor[];
}
