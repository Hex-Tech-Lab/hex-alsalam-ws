import type { ReactNode } from "react";
import { Cairo, Inter } from "next/font/google";
import { IconifyInit } from "@/components/IconifyInit";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('alsalam-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${inter.variable} ${cairo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#07111c] dark:text-slate-100">
        <IconifyInit />
        {children}
      </body>
    </html>
  );
}
