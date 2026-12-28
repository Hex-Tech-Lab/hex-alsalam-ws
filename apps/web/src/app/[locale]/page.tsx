import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { HospitalPortal } from "@/components/HospitalPortal";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale });
  const site = jsonHospitalRepository.getSiteContent();
  const clinics = jsonHospitalRepository.listDepartments("clinic");
  const services = jsonHospitalRepository.listDepartments("service");
  const doctors = jsonHospitalRepository.listDoctors();
  const orgTree = jsonHospitalRepository.getOrgTree();
  const contractors = jsonHospitalRepository.listContractors();
  const medicalDirectorDocCds = jsonHospitalRepository
    .listOrgPositions()
    .filter((p) => p.isMedicalDirector && p.holderDocCd !== null)
    .map((p) => p.holderDocCd as number);

  return (
    <HospitalPortal
      locale={locale}
      site={site}
      clinics={clinics}
      services={services}
      doctors={doctors}
      orgTree={orgTree}
      contractors={contractors}
      medicalDirectorDocCds={medicalDirectorDocCds}
      labels={{
        brandName: t("brand.name"),
        brandBranch: t("brand.branch"),
        hotlineLabel: t("brand.hotlineLabel"),
        nav: {
          departments: t("nav.departments"),
          doctors: t("nav.doctors"),
          org: t("nav.org"),
          insurance: t("nav.insurance"),
          faqs: t("nav.faqs"),
          contact: t("nav.contact"),
        },
        hero: {
          eyebrow: t("hero.eyebrow"),
          title: t("hero.title"),
          subtitle: t("hero.subtitle", {
            clinics: site.stats.clinics,
            services: site.stats.services,
            doctors: site.stats.doctorsIndex,
            contractors: site.stats.contractors,
          }),
          searchPlaceholder: t("hero.searchPlaceholder"),
          ctaDoctors: t("hero.ctaDoctors"),
          ctaEmergency: t("hero.ctaEmergency"),
          statClinics: t("hero.statClinics"),
          statServices: t("hero.statServices"),
          statDoctors: t("hero.statDoctors"),
          statInsurance: t("hero.statInsurance"),
        },
        departments: {
          title: t("departments.title"),
          subtitle: t("departments.subtitle"),
          tabClinics: t("departments.tabClinics"),
          tabServices: t("departments.tabServices"),
          filterPlaceholder: t("departments.filterPlaceholder"),
          empty: t("departments.empty"),
        },
        doctors: {
          title: t("doctors.title"),
          subtitle: t("doctors.subtitle"),
          searchPlaceholder: t("doctors.searchPlaceholder"),
          filterAll: t.raw("doctors.filterAll") as string,
          filterDeep: t.raw("doctors.filterDeep") as string,
          filterPhotos: t("doctors.filterPhotos"),
          badgeDeep: t("doctors.badgeDeep"),
          badgeIndex: t("doctors.badgeIndex"),
          badgeMedicalDirector: t("doctors.badgeMedicalDirector"),
          viewProfile: t("doctors.viewProfile"),
          quickInfo: t("doctors.quickInfo"),
          noResults: t("doctors.noResults"),
          showMore: t.raw("doctors.showMore") as string,
        },
        org: {
          title: t("org.title"),
          subtitle: t("org.subtitle"),
          notice: t("org.notice"),
          provenanceFounder: t("org.provenanceFounder"),
          provenancePending: t("org.provenancePending"),
          vacantSlot: t("org.vacantSlot"),
        },
        insurance: {
          title: t("insurance.title"),
          subtitle: t("insurance.subtitle", { count: contractors.length }),
          searchPlaceholder: t("insurance.searchPlaceholder"),
          empty: t("insurance.empty"),
        },
        about: {
          title: t("about.title"),
          faqsTitle: t("about.faqsTitle"),
          contactTitle: t("about.contactTitle"),
          hotlineCard: t("about.hotlineCard"),
          addressCard: t("about.addressCard"),
          emailCard: t("about.emailCard"),
          directions: t("about.directions"),
          footerRights: t("about.footerRights"),
        },
      }}
    />
  );
}
