"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/AppIcon";
import { checkApiHealth } from "@/lib/alsalam-api";
import { ScrollProgressRail } from "../ScrollProgressRail";
import { ThemeToggle } from "../ThemeToggle";

interface AdminShellProps {
  active: "schedules" | "manage";
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function AdminShell({ active, title, subtitle, actions, children }: AdminShellProps) {
  const [apiStatus, setApiStatus] = useState<"checking" | "live" | "offline">("checking");
  const [hasRedis, setHasRedis] = useState(false);

  useEffect(() => {
    let alive = true;
    checkApiHealth().then((res) => {
      if (!alive) return;
      if (res?.ok && res.dbConfigured) {
        setApiStatus("live");
        setHasRedis(Boolean(res.redisConfigured));
      } else {
        setApiStatus("offline");
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#07111c] dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1624]/95 print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-4">
            <Link href="/en/" className="flex shrink-0 items-center" aria-label="Al Salam Hospital">
              <span className="brand-logo-wrap inline-flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/alsalam-logo.png" alt="Al Salam Hospital" className="h-9 w-auto object-contain" />
              </span>
            </Link>
            <span className="hidden border-s border-slate-200 ps-4 text-xs font-semibold uppercase tracking-wide text-teal-800 sm:inline dark:border-slate-700 dark:text-teal-300">
              Staff Scheduling Desk
            </span>
          </div>

          <nav className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            <Link
              href="/admin/schedules/"
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-3 transition ${
                active === "schedules"
                  ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950"
                  : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Icon icon="lucide:calendar-days" width={14} height={14} />
              Clinic Schedules
            </Link>
            <Link
              href="/admin/manage-schedules/"
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-3 transition ${
                active === "manage"
                  ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950"
                  : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Icon icon="lucide:calendar-cog" width={14} height={14} />
              Manage Doctor Shifts
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle locale="en" />
            <Link
              href="/en/"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-400"
            >
              <Icon icon="lucide:external-link" width={13} height={13} />
              Patient Site
            </Link>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-6 md:py-8">
        <nav aria-label="Breadcrumb" className="mb-3 print:hidden">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <li className="inline-flex items-center gap-1.5">
              <Link href="/en/" className="font-medium text-teal-800 hover:underline dark:text-teal-300">
                Al Salam Hospital
              </Link>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon icon="lucide:chevron-right" width={13} height={13} aria-hidden="true" className="text-slate-400" />
              <span className="font-medium text-slate-700 dark:text-slate-300">Staff Desk</span>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon icon="lucide:chevron-right" width={13} height={13} aria-hidden="true" className="text-slate-400" />
              <span aria-current="page" className="font-semibold text-slate-900 dark:text-slate-100">
                {active === "schedules" ? "Clinic Schedules" : "Manage Doctor Shifts"}
              </span>
            </li>
          </ol>
        </nav>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
              {title}
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
        </div>

        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs text-teal-950 dark:border-teal-800/70 dark:bg-teal-950/40 dark:text-teal-200 print:hidden">
          <Icon icon="lucide:info" width={15} height={15} className="mt-0.5 shrink-0" />
          <span>
            {apiStatus === "live"
              ? `Live backend connected (Postgres${hasRedis ? " + Redis rate limit" : ""}). Patient booking requests submit directly to the database; browser-local calendar edits sync immediately across tabs on this device.`
              : "Interactive scheduling workspace seeded from real published doctor hours. Edits in Manage Doctor Shifts update Clinic Schedules immediately and persist on this device."}
          </span>
        </div>

        {children}
      </main>
    </div>
  );
}
