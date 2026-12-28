export type Locale = "en" | "ar" | "fr";

export interface LocalizedText {
  en: string;
  ar: string;
  fr?: string;
}

export interface LocalizedList {
  en: string[];
  ar: string[];
  fr?: string[];
}

export type DataProvenance =
  | "live_site_extracted"
  | "founder_provided"
  | "inferred_pending_confirmation";

export type DepartmentType = "clinic" | "service";

export interface Department {
  depCd: number;
  type: DepartmentType;
  imageUrl: string;
  title: LocalizedText;
  summary: LocalizedText;
  sourceUrl: { en: string; ar: string };
}

export interface DoctorIndexEntry {
  docCd: number;
  name: LocalizedText;
  title: LocalizedText;
  imageUrl: string;
  hasRealPhoto: boolean;
  depGrp: number[];
  sourceUrl: { en: string; ar: string };
}

export interface DoctorDeepProfile {
  docCd: number;
  pinned: boolean;
  hasRealPhoto: boolean;
  imageUrl: string;
  heading: LocalizedText;
  bioLines: LocalizedList;
  scheduleRows: { en: string[][]; ar: string[][] };
  sourceUrl: { en: string; ar: string };
}

export interface Doctor extends DoctorIndexEntry {
  isDeepScraped: boolean;
  pinned: boolean;
  bioLines: LocalizedList;
  scheduleRows: { en: string[][]; ar: string[][] };
}

export interface DoctorDepartmentMembership {
  docCd: number;
  depCd: number;
  roleInDepartment: LocalizedText;
  isPrimary: boolean;
  provenance: DataProvenance;
}

export interface OrgPosition {
  id: string;
  parentPositionId: string | null;
  level: number;
  rankOrder: number;
  unit: LocalizedText;
  title: LocalizedText;
  holderDocCd: number | null;
  isMedicalDirector?: boolean;
  provenance: DataProvenance;
  note?: string;
}

export interface OrgNode extends OrgPosition {
  holder: DoctorIndexEntry | null;
  children: OrgNode[];
}

export interface Contractor {
  slug: string;
  name: LocalizedText;
  logoUrl: string;
}

export interface SiteStats {
  clinics: number;
  services: number;
  contractors: number;
  doctorsIndex: number;
  doctorsDeepSample: number;
  sampleBinCounts: Record<string, number>;
  sampleRealPhotos: number;
  samplePinnedDocCds: number[];
}

export interface SiteContent {
  extractedAtUtc: string;
  sourceBaseUrl: string;
  hotline: string;
  address: LocalizedText;
  email: string;
  facebook: string;
  about: LocalizedList;
  faqs: Array<{ question: string; answer: string }>;
  stats: SiteStats;
}
