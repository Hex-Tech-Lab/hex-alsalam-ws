#!/usr/bin/env node
/**
 * Generates crisp 1200x630 OpenGraph social preview PNGs (WhatsApp / LinkedIn)
 * using sharp@0.35.6 (Arabic ligature shaping verified via pass9_sharp_ar_probe.png).
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const requireFromWeb = createRequire(new URL("../apps/web/package.json", import.meta.url));
const sharp = requireFromWeb("sharp");

const outDir = path.join("apps/web/public/og");
fs.mkdirSync(outDir, { recursive: true });

const docs = JSON.parse(fs.readFileSync("packages/domain/src/data/doctors-index.json", "utf8"));
const depts = JSON.parse(fs.readFileSync("packages/domain/src/data/departments.json", "utf8"));

function esc(s, max = 72) {
  let clean = String(s || "").trim();
  if (clean.length > max) {
    const cut = clean.slice(0, max);
    const sp = cut.lastIndexOf(" ");
    clean = (sp > 20 ? cut.slice(0, sp) : cut).replace(/[\s\-–—:,;]+$/, "") + "…";
  }
  return clean
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeSvg({ eyebrow, title, subtitle, rtl = false }) {
  const anchor = rtl ? "end" : "start";
  const tx = rtl ? 1110 : 90;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#07111c"/>
        <stop offset="55%" stop-color="#0c2b33"/>
        <stop offset="100%" stop-color="#0f766e"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="${rtl ? 140 : 1060}" cy="110" r="220" fill="#2dd4bf" fill-opacity="0.12"/>
    <circle cx="${rtl ? 1050 : 150}" cy="560" r="190" fill="#0ea5e9" fill-opacity="0.10"/>
    <rect x="${rtl ? 1110 - 96 : 90}" y="92" width="96" height="6" rx="3" fill="#2dd4bf"/>
    <text x="${tx}" y="148" text-anchor="${anchor}" font-family="sans-serif" font-size="24" font-weight="600" fill="#99f6e4">${esc(eyebrow, 64)}</text>
    <text x="${tx}" y="290" text-anchor="${anchor}" font-family="sans-serif" font-size="56" font-weight="700" fill="#ffffff">${esc(title, 56)}</text>
    <text x="${tx}" y="365" text-anchor="${anchor}" font-family="sans-serif" font-size="27" fill="#cbd5e1">${esc(subtitle, 82)}</text>
    <line x1="90" y1="490" x2="1110" y2="490" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
    <text x="${tx}" y="548" text-anchor="${anchor}" font-family="sans-serif" font-size="28" font-weight="600" fill="#ffffff">Al Salam Hospital · Mohandessin</text>
    <text x="${rtl ? 90 : 1110}" y="548" text-anchor="${rtl ? "start" : "end"}" font-family="sans-serif" font-size="30" font-weight="700" fill="#5eead4">24/7 Hotline: 15745</text>
  </svg>`;
}

const jobs = [
  {
    file: "home-en.png",
    svg: makeSvg({
      eyebrow: "MOHANDESSIN · CAIRO · SINCE 1982",
      title: "Al Salam Hospital",
      subtitle: "41 clinics · 10 diagnostic services · 200 physicians · 78 insurers",
    }),
  },
  {
    file: "home-ar.png",
    svg: makeSvg({
      eyebrow: "المهندسين · القاهرة · منذ 1982",
      title: "مستشفى السلام بالمهندسين",
      subtitle: "41 عيادة خارجية · 10 خدمات تشخيصية · 200 طبيب · 78 جهة تأمين",
      rtl: true,
    }),
  },
  {
    file: "home-fr.png",
    svg: makeSvg({
      eyebrow: "MOHANDESSIN · LE CAIRE · DEPUIS 1982",
      title: "Hôpital Alsalam",
      subtitle: "41 cliniques · 10 services diagnostiques · 200 médecins · 78 assurances",
    }),
  },
];

for (const dept of depts) {
  jobs.push({
    file: `dept-${dept.depCd}.png`,
    svg: makeSvg({
      eyebrow: dept.type === "clinic" ? "OUTPATIENT CLINIC" : "DIAGNOSTIC SERVICE",
      title: dept.title.en,
      subtitle: dept.title.ar,
    }),
  });
}

for (const doc of docs) {
  jobs.push({
    file: `doc-${doc.docCd}.png`,
    svg: makeSvg({
      eyebrow: doc.credentials?.rankLabel?.en || "PHYSICIAN",
      title: doc.name.en,
      subtitle: doc.title.en,
    }),
  });
}

const t0 = Date.now();
const BATCH = 16;
for (let i = 0; i < jobs.length; i += BATCH) {
  await Promise.all(
    jobs.slice(i, i + BATCH).map((j) =>
      sharp(Buffer.from(j.svg))
        .png({ compressionLevel: 9, palette: true })
        .toFile(path.join(outDir, j.file))
    )
  );
}
console.log(`Generated ${jobs.length} OG social cards in ${outDir} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
