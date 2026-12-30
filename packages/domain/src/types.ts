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

export type AcademicRank =
  | "professor_emeritus"
  | "professor"
  | "assistant_professor"
  | "lecturer"
  | "consultant"
  | "specialist"
  | "therapist"
  | "physician";

export type AcademicDegree =
  | "MD_PhD"
  | "Fellowship"
  | "Board"
  | "MSc"
  | "Unspecified";

export interface DoctorCredentials {
  academicRank: AcademicRank;
  academicDegree: AcademicDegree;
  rankLabel: LocalizedText;
  degreeLabel: LocalizedText;
  displayPrefix: LocalizedText;
  university: string;
}

export interface ExternalClinicLocation {
  label: LocalizedText;
  address: LocalizedText;
  phone: string;
}

export interface StructuredBio {
  summary: LocalizedText;
  externalClinics: ExternalClinicLocation[];
  languages: string[];
  /** Optional provenance metadata for UI transparency / auditing. */
  languageSources?: Record<string, "verified" | "inferred_education" | "inferred_heritage">;
}

export interface DepartmentSummary {
  depCd: number;
  type: DepartmentType;
  imageUrl: string;
  title: LocalizedText;
  summary: LocalizedText;
  linkedDocCount: number;
}

export interface Department {
  depCd: number;
  type: DepartmentType;
  imageUrl: string;
  title: LocalizedText;
  summary: LocalizedText;
  description?: LocalizedList;
  linkedDocCds?: number[];
  sourceUrl: { en: string; ar: string };
}

export interface DoctorCardSummary {
  docCd: number;
  name: LocalizedText;
  title: LocalizedText;
  imageUrl: string;
  hasRealPhoto: boolean;
  depGrp: number[];
  credentials?: DoctorCredentials;
  hasSchedule: boolean;
}

export interface DoctorIndexEntry {
  docCd: number;
  name: LocalizedText;
  title: LocalizedText;
  imageUrl: string;
  hasRealPhoto: boolean;
  depGrp: number[];
  credentials?: DoctorCredentials;
  sourceUrl: { en: string; ar: string };
}

export interface DoctorDeepProfile {
  docCd: number;
  pinned: boolean;
  hasRealPhoto: boolean;
  imageUrl: string;
  heading: LocalizedText;
  credentials?: DoctorCredentials;
  bioLines: LocalizedList;
  structuredBio?: StructuredBio;
  scheduleRows: { en: string[][]; ar: string[][]; fr?: string[][] };
  sourceUrl: { en: string; ar: string };
}

export interface Doctor extends DoctorIndexEntry {
  isDeepScraped: boolean;
  pinned: boolean;
  bioLines: LocalizedList;
  structuredBio?: StructuredBio;
  scheduleRows: { en: string[][]; ar: string[][]; fr?: string[][] };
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

export interface HistoryMilestone {
  year: string;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface LocalizedFaq {
  q: LocalizedText;
  a: LocalizedText;
}

export interface LabPrepGuide {
  id: string;
  category: LocalizedText;
  title: LocalizedText;
  duration: LocalizedText;
  steps: LocalizedList;
}

export interface SiteStats {
  clinics: number;
  services: number;
  contractors: number;
  doctorsIndex: number;
  doctorsDeepSample: number;
  departmentDoctorLinks?: number;
  frDepartments?: number;
  frDoctors?: number;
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
  history?: HistoryMilestone[];
  faqs: Array<{ question: string; answer: string }>;
  faqsLocalized?: LocalizedFaq[];
  labPrepGuides?: LabPrepGuide[];
  stats: SiteStats;
}
