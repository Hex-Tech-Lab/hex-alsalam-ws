"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function RootRedirectPage() {
  useEffect(() => {
    window.location.replace("/en/");
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-sm text-slate-600">
      <Link href="/en/" className="underline">
        Al Salam Hospital — Continue to English (/en/)
      </Link>
    </main>
  );
}
