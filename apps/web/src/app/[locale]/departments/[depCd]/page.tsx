import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Locale } from "@hex-alsalam/domain";
import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { routing } from "@/i18n/routing";
import { DepartmentDetailView } from "@/components/DepartmentDetailView";

export function generateStaticParams() {
  const departments = jsonHospitalRepository.listDepartments();
  return routing.locales.flatMap((locale) =>
    departments.map((dept) => ({ locale, depCd: String(dept.depCd) }))
  );
}

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; depCd: string }>;
}) {
  const { locale: rawLocale, depCd: rawDepCd } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const depCd = Number(rawDepCd);
  const department = Number.isFinite(depCd)
    ? jsonHospitalRepository.getDepartment(depCd)
    : null;
  if (!department) {
    notFound();
  }

  const t = await getTranslations({ locale });
  const site = jsonHospitalRepository.getSiteContent();
  const doctors = jsonHospitalRepository.listDepartmentDoctorSummaries(depCd);

  return (
    <DepartmentDetailView
      department={department}
      doctors={doctors}
      hotline={site.hotline}
      brandName={t("brand.name")}
      locale={locale}
      labels={{
        backToAll: t("departments.backToAll"),
        tabClinics: t("departments.tabClinics"),
        tabServices: t("departments.tabServices"),
        departmentTeam: t("departments.departmentTeam"),
        noLinkedDoctors: t("departments.noLinkedDoctors"),
        callDepartment: t("departments.callDepartment"),
        viewProfile: t("doctors.viewProfile"),
      }}
    />
  );
}
