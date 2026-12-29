#!/usr/bin/env node
/**
 * ARTAS + Adversarial Audit static scan for hex-alsalam-ws.
 * Ports the four ARTAS structural checks from hex-expan's qa-intel rules
 * (V05 fail-open filter, V10 unbounded body read, V19 non-idempotent retry,
 * V20 unconsumed stream leak) plus static-export & client-copy hygiene checks.
 */
import fs from "node:fs";
import path from "node:path";

const ROOTS = ["apps/web/src", "apps/web/messages", "packages/domain/src"];
const SKIP_DIRS = new Set(["node_modules", ".next", "out", "__tests__", "data"]);
const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|json)$/;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (SOURCE_EXT.test(entry.name)) out.push(full);
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(r));
const findings = [];

function add(sev, rule, file, line, msg) {
  findings.push({ sev, rule, file: file.replace(/\\/g, "/"), line, msg });
}

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);
  const isUi = file.startsWith("apps/web/src/components") || file.startsWith("apps/web/messages");
  const isCode = /\.(ts|tsx|js|jsx|mjs)$/.test(file);

  // 1. Client-facing internal copy leak check
  if (isUi) {
    const leakRe = /\b(Cloudflare|Vercel|Next\.js|Phase\s+[12]|replica|prototype|Doc_Cd|Dep_Cd|founder_provided|founder input|index card|scrape|extraction)\b/i;
    lines.forEach((ln, i) => {
      if (leakRe.test(ln) && !ln.trim().startsWith("//") && !ln.trim().startsWith("/*")) {
        add("HIGH", "COPY_LEAK", file, i + 1, `Internal term in client-facing file: ${ln.trim().slice(0, 90)}`);
      }
    });
  }

  if (!isCode) continue;

  // 2. ARTAS V20 — unconsumed stream leak (!res.ok return/throw without cancel/consume)
  if (/\bfetch\s*\(/.test(text)) {
    lines.forEach((ln, i) => {
      if (/if\s*\(\s*!\s*\w+(\?\.)?ok\s*\)\s*(return|throw)/.test(ln)) {
        const block = lines.slice(i, i + 5).join(" ");
        if (!/(\.body\??\.cancel\(|\.text\(|\.json\(|\.arrayBuffer\(|\.blob\()/.test(block)) {
          add("MEDIUM", "ARTAS_V20", file, i + 1, "fetch error exit without consuming/cancelling response body");
        }
      }
    });
  }

  // 3. ARTAS V10 — unbounded arrayBuffer() read
  if (/\.arrayBuffer\(\)/.test(text) && !/content-length/i.test(text)) {
    lines.forEach((ln, i) => {
      if (/\.arrayBuffer\(\)/.test(ln)) {
        add("MEDIUM", "ARTAS_V10", file, i + 1, "Unbounded .arrayBuffer() read without content-length check");
      }
    });
  }

  // 4. ARTAS V19 — retry loop calling mutating fetch without GET/HEAD gate or Idempotency-Key
  if (/\b(for|while)\s*\(/.test(text) && /\bfetch\s*\(/.test(text) && /(POST|PUT|PATCH|DELETE)/.test(text)) {
    if (!/(GET|HEAD)/.test(text) && !/idempotency/i.test(text)) {
      add("HIGH", "ARTAS_V19", file, 1, "Possible mutating fetch inside loop without GET/HEAD gate or Idempotency-Key");
    }
  }

  // 5. ARTAS V05 — fail-open PostgREST filter (.eq/.neq/.in/.filter with optional param)
  lines.forEach((ln, i) => {
    if (/\.(eq|neq|in|filter)\s*\([^,]+,\s*(undefined|null)\b/.test(ln)) {
      add("HIGH", "ARTAS_V05", file, i + 1, "Null/undefined filter value passed to query builder");
    }
  });

  // 6. Security hygiene — target="_blank" without rel="noopener"
  lines.forEach((ln, i) => {
    if (ln.includes('target="_blank"')) {
      const ctx = lines.slice(Math.max(0, i - 1), i + 3).join(" ");
      if (!ctx.includes("noopener")) {
        add("MEDIUM", "TABNABBING", file, i + 1, 'target="_blank" missing rel="noopener noreferrer"');
      }
    }
  });

  // 7. Security hygiene — insecure http:// asset links
  lines.forEach((ln, i) => {
    if (/http:\/\/(?!127\.0\.0\.1|localhost|www\.w3\.org)/.test(ln) && !ln.trim().startsWith("//") && !ln.trim().startsWith("*")) {
      add("MEDIUM", "INSECURE_HTTP", file, i + 1, `Insecure http:// URL: ${ln.trim().slice(0, 90)}`);
    }
  });

  // 8. Theme consistency — unlayered dark-mode !important hacks in TS/CSS
  lines.forEach((ln, i) => {
    if (ln.includes("dangerouslySetInnerHTML") && !file.endsWith("[locale]/layout.tsx") && !file.endsWith("admin/layout.tsx")) {
      add("HIGH", "XSS_RAW_HTML", file, i + 1, "Unexpected dangerouslySetInnerHTML outside THEME_INIT_SCRIPT allowlist");
    }
  });

  // 9. TRUTHFUL_OUTCOME — static forms claiming "received" without backend
  if (isUi && /(request|message)\s+received/i.test(text)) {
    add("HIGH", "TRUTHFUL_OUTCOME", file, 1, 'UI copy claims "received" without backend delivery');
  }
}

// 10. Check globals.css for !important dark-mode patchwork
const cssPath = "apps/web/src/app/globals.css";
if (fs.existsSync(cssPath)) {
  const cssLines = fs.readFileSync(cssPath, "utf8").split(/\r?\n/);
  cssLines.forEach((ln, i) => {
    if (/html\.dark[\s\S]*!important/.test(ln)) {
      add("MEDIUM", "DARK_IMPORTANT_HACK", cssPath, i + 1, "Avoid !important dark overrides; use Tailwind dark: utilities");
    }
  });
}

console.log(JSON.stringify({ scannedFiles: files.length, findingsCount: findings.length, findings }, null, 2));
if (findings.some((f) => f.sev === "HIGH")) {
  process.exit(1);
}
