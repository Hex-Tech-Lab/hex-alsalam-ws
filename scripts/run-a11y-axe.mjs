#!/usr/bin/env node
/**
 * Automated WCAG 2.1 AA audit using @axe-core/playwright + system Chrome.
 * Usage: node scripts/run-a11y-axe.mjs [baseUrl]
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const requireFromWeb = createRequire(new URL("../apps/web/package.json", import.meta.url));
const { chromium } = requireFromWeb("@playwright/test");
const { default: AxeBuilder } = requireFromWeb("@axe-core/playwright");

const BASE = process.argv[2] || "http://127.0.0.1:8799";
const ROUTES = [
  "/en/",
  "/ar/",
  "/fr/",
  "/en/doctors/200/",
  "/ar/doctors/200/",
  "/en/departments/1/",
  "/admin/schedules/",
];

const executablePath = fs.existsSync("/usr/bin/google-chrome")
  ? "/usr/bin/google-chrome"
  : undefined;

const browser = await chromium.launch({ headless: true, executablePath });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const results = [];
let totalSerious = 0;

for (const route of ROUTES) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(400);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  const serious = scan.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  );
  totalSerious += serious.length;
  results.push({
    route,
    violationsCount: scan.violations.length,
    seriousCount: serious.length,
    violations: scan.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      help: v.help,
    })),
  });
  console.log(
    `  [AXE] ${route.padEnd(22)} total=${scan.violations.length} serious/critical=${serious.length}`
  );
}

await browser.close();
const outPath = path.join("docs/for_sharing", "pass9_a11y_axe_report.json");
fs.writeFileSync(
  outPath,
  JSON.stringify({ baseUrl: BASE, totalSerious, results }, null, 2) + "\n"
);
console.log(`Saved ${outPath} | serious/critical=${totalSerious}`);
if (totalSerious > 0) {
  console.log(JSON.stringify(results.filter((r) => r.seriousCount > 0), null, 2));
}
