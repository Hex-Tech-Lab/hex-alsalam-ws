import type { ReactNode } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  Alexandria,
  Cairo,
  Fraunces,
  Inter,
  Plus_Jakarta_Sans,
  Readex_Pro,
} from "next/font/google";
import { IconifyInit } from "@/components/IconifyInit";
import { ToasterProvider } from "@/components/ToasterProvider";
import { isRtlLocale, routing } from "@/i18n/routing";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading-latin",
  weight: ["500", "600", "700"],
});
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display-latin",
  weight: ["500", "600", "700"],
});
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-body-ar",
  weight: ["400", "500", "600", "700"],
});
const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-heading-ar",
  weight: ["500", "600", "700"],
});
const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-display-ar",
  weight: ["500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('alsalam-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${fraunces.variable} ${cairo.variable} ${readexPro.variable} ${alexandria.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#07111c] dark:text-slate-100">
        <IconifyInit />
        <ToasterProvider locale={locale} />
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
