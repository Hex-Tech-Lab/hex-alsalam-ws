import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { HospitalPortal } from "@/components/HospitalPortal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = (rawLocale === "ar" || rawLocale === "fr" ? rawLocale : "en") as Locale;
  const t = await getTranslations({ locale });
  const title = t("brand.name");
  const description = t("hero.title");
  const img = `/og/home-${locale}.png`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: img, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [img] },
  };
}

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
  const clinics = jsonHospitalRepository.listDepartmentSummaries("clinic");
  const services = jsonHospitalRepository.listDepartmentSummaries("service");
  const doctors = jsonHospitalRepository.listDoctorSummaries();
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
          labPrep: t("nav.labPrep"),
          org: t("nav.org"),
          insurance: t("nav.insurance"),
          history: t("nav.history"),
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
        quickActions: {
          emergency: t("quickActions.emergency"),
          findDoctor: t("quickActions.findDoctor"),
          clinics: t("quickActions.clinics"),
          labPrep: t("quickActions.labPrep"),
          insurance: t("quickActions.insurance"),
          directions: t("quickActions.directions"),
        },
        departments: {
          title: t("departments.title"),
          subtitle: t("departments.subtitle"),
          tabClinics: t("departments.tabClinics"),
          tabServices: t("departments.tabServices"),
          filterPlaceholder: t("departments.filterPlaceholder"),
          viewDetails: t("departments.viewDetails"),
          physiciansCount: t.raw("departments.physiciansCount") as string,
          empty: t("departments.empty"),
        },
        doctors: {
          title: t("doctors.title"),
          subtitle: t("doctors.subtitle", { count: doctors.length }),
          searchPlaceholder: t("doctors.searchPlaceholder"),
          filterAll: t.raw("doctors.filterAll") as string,
          filterSchedules: t.raw("doctors.filterSchedules") as string,
          filterPhotos: t("doctors.filterPhotos"),
          rankAll: t("doctors.rankAll"),
          rankProfessor: t("doctors.rankProfessor"),
          rankConsultant: t("doctors.rankConsultant"),
          rankSpecialist: t("doctors.rankSpecialist"),
          badgeSchedule: t("doctors.badgeSchedule"),
          badgeMedicalDirector: t("doctors.badgeMedicalDirector"),
          clearFilters: t("doctors.clearFilters"),
          viewProfile: t("doctors.viewProfile"),
          noResults: t("doctors.noResults"),
          showMore: t.raw("doctors.showMore") as string,
        },
        labPrep: {
          title: t("labPrep.title"),
          subtitle: t("labPrep.subtitle"),
          resultsTitle: t("labPrep.resultsTitle"),
          resultsBody: t("labPrep.resultsBody"),
          resetChecks: t("labPrep.resetChecks"),
          printChecklist: t("labPrep.printChecklist"),
          copied: t("labPrep.copied"),
          copyHotline: t("labPrep.copyHotline"),
        },
        org: {
          title: t("org.title"),
          subtitle: t("org.subtitle"),
          medicalDirector: t("org.medicalDirector"),
        },
        insurance: {
          title: t("insurance.title"),
          subtitle: t("insurance.subtitle", { count: contractors.length }),
          searchPlaceholder: t("insurance.searchPlaceholder"),
          empty: t("insurance.empty"),
          dialogTitle: t("insurance.dialogTitle"),
          checklist1: t("insurance.checklist1"),
          checklist2: t("insurance.checklist2"),
          checklist3: t("insurance.checklist3"),
          callBilling: t("insurance.callBilling"),
        },
        history: {
          title: t("history.title"),
          subtitle: t("history.subtitle"),
        },
        about: {
          title: t("about.title"),
          faqsTitle: t("about.faqsTitle"),
          contactTitle: t("about.contactTitle"),
          contactSubtitle: t("about.contactSubtitle"),
          hotlineCard: t("about.hotlineCard"),
          addressCard: t("about.addressCard"),
          emailCard: t("about.emailCard"),
          directions: t("about.directions"),
          formName: t("about.formName"),
          formPhone: t("about.formPhone"),
          formTopic: t("about.formTopic"),
          topicAppointment: t("about.topicAppointment"),
          topicInsurance: t("about.topicInsurance"),
          topicLab: t("about.topicLab"),
          topicFeedback: t("about.topicFeedback"),
          topicGeneral: t("about.topicGeneral"),
          formMessage: t("about.formMessage"),
          formSubmit: t("about.formSubmit"),
          formSuccessTitle: t("about.formSuccessTitle"),
          formSuccessBody: t("about.formSuccessBody"),
          sendEmail: t("about.sendEmail"),
          copyDetails: t("about.copyDetails"),
          copiedDetails: t("about.copiedDetails"),
          copyFailed: t("about.copyFailed"),
          footerRights: t("about.footerRights"),
        },
      }}
    />
  );
}
