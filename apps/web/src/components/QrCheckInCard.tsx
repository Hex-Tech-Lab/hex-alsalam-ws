"use client";

import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useReactToPrint } from "react-to-print";
import { Icon } from "@/components/AppIcon";
import { toast } from "sonner";
import type { Locale } from "@hex-alsalam/domain/types";

interface QrCheckInCardProps {
  value: string;
  title: string;
  subtitle?: string;
  hotline?: string;
  locale: Locale;
}

const COPY: Record<Locale, { scan: string; print: string; copied: string; copyUrl: string }> = {
  en: {
    scan: "Scan at reception or share",
    print: "Print Pass",
    copied: "Link copied",
    copyUrl: "Copy Link",
  },
  ar: {
    scan: "امسح الرمز عند الاستقبال أو شارك الرابط",
    print: "طباعة البطاقة",
    copied: "تم نسخ الرابط",
    copyUrl: "نسخ الرابط",
  },
  fr: {
    scan: "Scanner à l'accueil ou partager",
    print: "Imprimer la fiche",
    copied: "Lien copié",
    copyUrl: "Copier le lien",
  },
};

export function QrCheckInCard({ value, title, subtitle, hotline = "15745", locale }: QrCheckInCardProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const copy = COPY[locale];

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: title,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(copy.copied);
    } catch {
      toast.error(value);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0f1d2e]">
      <div
        ref={printRef}
        className="flex flex-col items-center gap-3 rounded-xl bg-white p-4 text-center text-slate-900 print:p-8"
      >
        <QRCodeSVG
          value={value}
          size={128}
          level="M"
          title={title}
          marginSize={2}
        />
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>
          {subtitle && <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>}
          <p className="mt-1 text-[11px] font-medium text-teal-800">
            {copy.scan} · {hotline}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 print:hidden">
        <button
          type="button"
          onClick={() => handlePrint()}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
        >
          <Icon icon="lucide:printer" width={14} height={14} />
          {copy.print}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Icon icon="lucide:copy" width={14} height={14} />
          {copy.copyUrl}
        </button>
      </div>
    </div>
  );
}
