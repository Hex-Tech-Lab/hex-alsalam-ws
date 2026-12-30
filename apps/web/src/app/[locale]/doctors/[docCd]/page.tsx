import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { pickText } from "@hex-alsalam/domain/text";
import { routing } from "@/i18n/routing";
import { DoctorProfileView } from "@/components/DoctorProfileView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; docCd: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, docCd: rawDocCd } = await params;
  const locale = (rawLocale === "ar" || rawLocale === "fr" ? rawLocale : "en") as Locale;
  const doc = jsonHospitalRepository.getDoctor(Number(rawDocCd));
  if (!doc) return {};
  const title = `${pickText(doc.name, locale)} — Al Salam Hospital`;
  const description = pickText(doc.title, locale);
  const img = `/og/doc-${doc.docCd}.png`;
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
