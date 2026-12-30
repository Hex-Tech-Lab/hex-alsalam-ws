#!/usr/bin/env node
/**
 * Verifies installed workspace package.json versions match tech-freeze.json.
 * Ported from hex-expan/scripts/verify_freeze.ts.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const freezePath = path.join(root, "tech-freeze.json");
if (!fs.existsSync(freezePath)) {
  console.error("freeze:check FAIL — missing tech-freeze.json");
  process.exit(1);
}

const freeze = JSON.parse(fs.readFileSync(freezePath, "utf8"));
const manifests = [
  "package.json",
  "apps/web/package.json",
  "apps/api/package.json",
  "packages/domain/package.json",
].filter((rel) => fs.existsSync(path.join(root, rel)));

const actual = new Map();
for (const rel of manifests) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
  for (const section of ["dependencies", "devDependencies"]) {
    const deps = pkg[section] || {};
    for (const [name, ver] of Object.entries(deps)) {
      if (typeof ver === "string" && !ver.startsWith("workspace:")) {
        actual.set(name, { ver, rel });
      }
    }
  }
}

const pinned = {};
function collectPins(obj) {
  if (!obj || typeof obj !== "object") return;
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && /^\d+\.\d+\.\d+/.test(v) && !k.startsWith("_")) {
      pinned[k] = v;
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      collectPins(v);
    }
  }
}
collectPins(freeze.proposed_npm_exact || freeze.packages || freeze.dependencies || freeze.pinned || {});

const drifts = [];
const beta = [];

for (const [name, { ver, rel }] of actual.entries()) {
  if (/-(alpha|beta|rc|canary|next|nightly)\b/i.test(ver)) {
    beta.push(`${name}@${ver} (${rel})`);
  }
  if (pinned[name] && pinned[name] !== ver) {
    drifts.push(`${name}: freeze=${pinned[name]} vs actual=${ver} (${rel})`);
  }
}

console.log(`freeze:check scanned ${manifests.length} manifests, ${Object.keys(pinned).length} pinned versions, ${actual.size} installed declarations.`);
if (beta.length) {
  console.error("freeze:check FAIL — forbidden prerelease/beta versions:");
  for (const b of beta) console.error("  -", b);
}
if (drifts.length) {
  console.error("freeze:check FAIL — version drift vs tech-freeze.json:");
  for (const d of drifts) console.error("  -", d);
}
if (beta.length || drifts.length) process.exit(1);
console.log("freeze:check PASS — zero prerelease versions, zero pin drifts.");
