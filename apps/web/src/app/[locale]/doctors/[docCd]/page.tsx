import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { routing } from "@/i18n/routing";
import { DoctorProfileView } from "@/components/DoctorProfileView";

export function generateStaticParams() {
  const doctors = jsonHospitalRepository.listDoctors();
  return routing.locales.flatMap((locale) =>
    doctors.map((doc) => ({ locale, docCd: String(doc.docCd) }))
  );
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ locale: string; docCd: string }>;
}) {
  const { locale: rawLocale, docCd: rawDocCd } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const docCd = Number(rawDocCd);
  const doctor = Number.isFinite(docCd)
    ? jsonHospitalRepository.getDoctor(docCd)
    : null;
  if (!doctor) {
    notFound();
  }

  const t = await getTranslations({ locale });
  const site = jsonHospitalRepository.getSiteContent();
  const departments = jsonHospitalRepository.listDoctorDepartmentEntities(doctor.docCd);
  const orgPositions = jsonHospitalRepository.getDoctorOrgPositions(doctor.docCd);

  return (
    <DoctorProfileView
      doctor={doctor}
      departments={departments}
      orgPositions={orgPositions}
      hotline={site.hotline}
      email={site.email}
      brandName={t("brand.name")}
      locale={locale}
      labels={{
        backToDirectory: t("profile.backToDirectory"),
        scheduleTitle: t("profile.scheduleTitle"),
        scheduleSubtitle: t("profile.scheduleSubtitle"),
        noSchedule: t("profile.noSchedule"),
        credentialsTitle: t("profile.credentialsTitle"),
        summaryTitle: t("profile.summaryTitle"),
        focusTitle: t("profile.focusTitle"),
        affiliationsTitle: t("profile.affiliationsTitle"),
        privateClinicsTitle: t("profile.privateClinicsTitle"),
        orgRoleTitle: t("profile.orgRoleTitle"),
        languagesLabel: t("profile.languagesLabel"),
        degreeLabel: t("profile.degreeLabel"),
        rankLabel: t("profile.rankLabel"),
        universityLabel: t("profile.universityLabel"),
        bookingTitle: t("profile.bookingTitle"),
        selectedSlot: t("profile.selectedSlot"),
        patientName: t("profile.patientName"),
        patientPhone: t("profile.patientPhone"),
        notes: t("profile.notes"),
        submit: t("profile.submit"),
        confirmTitle: t("profile.confirmTitle"),
        confirmBody: t("profile.confirmBody"),
        sendEmail: t("profile.sendEmail"),
        copyDetails: t("profile.copyDetails"),
        copiedDetails: t("profile.copiedDetails"),
        copyFailed: t("profile.copyFailed"),
        callNow: t("profile.callNow"),
        badgeMedicalDirector: t("doctors.badgeMedicalDirector"),
      }}
    />
  );
}
