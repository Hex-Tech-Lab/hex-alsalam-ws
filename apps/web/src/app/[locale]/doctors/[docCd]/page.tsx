import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { routing } from "@/i18n/routing";
import { DoctorProfileView } from "@/components/DoctorProfileView";

export function generateStaticParams() {
  const deepDoctors = jsonHospitalRepository.listDoctors({ deepOnly: true });
  return routing.locales.flatMap((locale) =>
    deepDoctors.map((doc) => ({ locale, docCd: String(doc.docCd) }))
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
  const doctor = Number.isFinite(docCd) ? jsonHospitalRepository.getDoctor(docCd) : null;
  if (!doctor) {
    notFound();
  }

  const t = await getTranslations({ locale });
  const site = jsonHospitalRepository.getSiteContent();
  const orgPositions = jsonHospitalRepository.getDoctorOrgPositions(doctor.docCd);

  return (
    <DoctorProfileView
      doctor={doctor}
      orgPositions={orgPositions}
      hotline={site.hotline}
      locale={locale}
      labels={{
        backToDirectory: t("profile.backToDirectory"),
        scheduleTitle: t("profile.scheduleTitle"),
        scheduleSubtitle: t("profile.scheduleSubtitle"),
        noSchedule: t("profile.noSchedule"),
        credentialsTitle: t("profile.credentialsTitle"),
        orgRoleTitle: t("profile.orgRoleTitle"),
        sourceLabel: t("profile.sourceLabel"),
        bookingTitle: t("profile.bookingTitle"),
        selectedSlot: t("profile.selectedSlot"),
        patientName: t("profile.patientName"),
        patientPhone: t("profile.patientPhone"),
        notes: t("profile.notes"),
        submit: t("profile.submit"),
        confirmTitle: t("profile.confirmTitle"),
        confirmBody: t("profile.confirmBody"),
        callNow: t("profile.callNow"),
        badgeDeep: t("doctors.badgeDeep"),
        badgeIndex: t("doctors.badgeIndex"),
        badgeMedicalDirector: t("doctors.badgeMedicalDirector"),
      }}
    />
  );
}
