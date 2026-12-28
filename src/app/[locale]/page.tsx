import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/domain/types";
import { jsonHospitalRepository } from "@/infrastructure/data/repository";
import { pickText } from "@/lib/i18n-text";
import { Link } from "@/i18n/navigation";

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
  const doctors = jsonHospitalRepository.listDoctors({ deepOnly: true }).slice(0, 6);
  const orgTree = jsonHospitalRepository.getOrgTree();
  const contractors = jsonHospitalRepository.listContractors().slice(0, 12);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-teal-700">
            {t("brand.branch")} · {t("brand.hotlineLabel")} {site.hotline}
          </p>
          <h1 className="text-2xl font-semibold text-slate-950">{t("brand.name")}</h1>
        </div>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/" locale="en" className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-100">EN</Link>
          <Link href="/" locale="ar" className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-100">العربية</Link>
          <Link href="/" locale="fr" className="rounded border border-slate-300 px-3 py-1 hover:bg-slate-100">FR</Link>
        </nav>
      </header>

      <section className="mb-12 rounded-2xl bg-gradient-to-br from-slate-900 to-teal-900 p-8 text-white">
        <p className="text-xs uppercase tracking-widest text-teal-200">{t("hero.eyebrow")}</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold">{t("hero.title")}</h2>
        <p className="mt-3 max-w-2xl text-slate-200">
          {t("hero.subtitle", {
            clinics: site.stats.clinics,
            services: site.stats.services,
            doctors: site.stats.doctorsIndex,
            contractors: site.stats.contractors,
          })}
        </p>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-xl font-semibold">{t("sections.orgTitle")}</h2>
        <p className="mb-4 text-sm text-slate-600">{t("sections.orgNotice")}</p>
        <div className="space-y-3">
          {orgTree.map((root) => (
            <div key={root.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{pickText(root.unit, locale)}</p>
              <p className="font-medium text-slate-900">{pickText(root.title, locale)}</p>
              <div className="mt-3 ms-4 space-y-2 border-s-2 border-teal-200 ps-4">
                {root.children.map((child) => (
                  <div key={child.id} className="rounded-lg bg-slate-50 p-3">
                    <p className="text-sm font-medium text-slate-900">{pickText(child.title, locale)}</p>
                    <p className="text-xs text-slate-600">
                      {child.holder ? pickText(child.holder.name, locale) : "—"} · {child.provenance}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">{t("sections.clinicsTitle")} ({clinics.length})</h2>
          <ul className="space-y-1 text-sm text-slate-700">
            {clinics.slice(0, 8).map((c) => (
              <li key={c.depCd}>{pickText(c.title, locale)}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">{t("sections.servicesTitle")} ({services.length})</h2>
          <ul className="space-y-1 text-sm text-slate-700">
            {services.slice(0, 8).map((s) => (
              <li key={s.depCd}>{pickText(s.title, locale)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-xl font-semibold">{t("sections.doctorsTitle")} ({site.stats.doctorsDeepSample}/{site.stats.doctorsIndex})</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {doctors.map((d) => (
            <article key={d.docCd} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-teal-700">
                #{d.docCd} · {d.isDeepScraped ? t("sections.deepProfileBadge") : t("sections.indexOnlyBadge")}
              </p>
              <h3 className="mt-1 font-medium text-slate-900">{pickText(d.name, locale)}</h3>
              <p className="mt-1 text-xs text-slate-600">{pickText(d.title, locale)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-xl font-semibold">{t("sections.contractorsTitle")} ({site.stats.contractors})</h2>
        <div className="flex flex-wrap gap-2">
          {contractors.map((c) => (
            <span key={c.slug} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700">
              {pickText(c.name, locale)}
            </span>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        {t("sections.footerRights")} · {pickText(site.address, locale)}
      </footer>
    </main>
  );
}
