# hex-alsalam-ws — Phase 0 Architecture & Stack Decision Sheet

Updated: 2026-12-28 Cairo (EET)
Repos:
- Public: `https://github.com/Hex-Tech-Lab/hex-alsalam-ws`
- Private: `https://github.com/Hex-Tech-Lab/hex-alsalam-ws-private`

## Verified Baseline from Last 3 Recent UI Projects

| Project | Framework | UI Kit | Motion | Upstash / Cloud |
|---|---|---|---|---|
| `hex-expan/web` | Next.js `16.4.5`, React `19.2.7`, Tailwind `4.3.0`, TS `6.0.3` | `@astryxdesign/core` `0.1.8` + `theme-neutral` `0.1.8` | `framer-motion` `12.40.0` | `@upstash/blob` `0.0.13`, Cloudflare R2 |
| `hex-diva` | Next.js `16.2.6`, React `19.2.7`, Tailwind `4.3.0`, TS `6.0.3` | `@astryxdesign/core` `^0.1.4` + `theme-neutral` `^0.1.4` | `framer-motion` `^12.40.0` | `@upstash/redis`, `@upstash/qstash`, `@upstash/ratelimit`, `@upstash/vector` |
| `hex-yt-intel/web` | Next.js `16.3.8`, React `19.2.7`, Tailwind `4.3.0` | Custom | `framer-motion` `^12.40.0` | Cloudflare Worker (`wrangler`) |

Key finding: `@astryxdesign/core` `0.1.8` has `exports: 123`, `dependencies: { "intl-messageformat": "^11.2.9" }`, `peerDependencies: { "@stylexjs/stylex": "^0.19.0", "react": ">=19.0.0", "react-dom": ">=19.0.0" }`, and zero `@radix-ui/*` dependencies.

---

## 1. Multilingual (`ar` RTL, `en`, `fr` + Future Locales)

| Criterion | A. `next-intl` (Recommended) | B. `react-intl` (FormatJS) | C. `Paraglide JS` (Inlang) |
|---|---|---|---|
| 1. Core strength | Purpose-built for Next.js App Router (`[locale]`, RSC, middleware, static generation) | Mature ICU standard engine (`intl-messageformat`) | Compile-time zero-runtime message functions |
| 2. Astryx & stack fit | Shares exact `intl-messageformat` engine already bundled by `@astryxdesign/core@0.1.8` | Exact same ICU engine, pairs cleanly with React 19 | Works with React 19, extra build plugin alongside StyleX |
| 3. `ar` / `en` / `fr` RTL & plurals | First-class ICU Arabic 6-plural-form support + localized URLs + `dir` switching | Full Arabic/French ICU plurals, dates, and numbers | Supports ICU/plural rules; routing setup is more manual |
| 4. Why choose it | Zero reinventing routing, SSR/SSG-safe, clean JSON catalogs easy to extend to 4+ languages | Best if migrating to non-Next.js React apps later | Smallest client JS bundle, strict compile-time missing-key errors |
| 5. Why not choose it | Tied to Next.js App Router conventions | More boilerplate for Next.js App Router RSC & locale routing | Smaller Next.js 16 ecosystem and fewer RTL/StyleX recipes |
| 6. Industry norm / verdict | De facto Next.js App Router i18n standard — pick A | Strong enterprise fallback | Rising option for bundle-obsessed SPAs |

---

## 2. Headless ARIA / Keyboard Escape Hatch ("Why Radix in specific?")

Note: Only invoked if `@astryxdesign/core@0.1.8` (123 exports) lacks a specific widget. Zero hand-rolled ARIA/keyboard behavior.

| Criterion | A. `@radix-ui/*` single pkg (Recommended) | B. `React Aria` (`react-aria-components`) | C. `Base UI` (`@base-ui-components/react`) |
|---|---|---|---|
| 1. Why it exists / core strength | Granular single-primitive npm packages (install 1 widget only, zero suite bloat) | Adobe's gold-standard WAI-ARIA + international date/calendar/locale hooks | Modern unstyled successor from former Radix + MUI authors |
| 2. RTL & Arabic/French a11y | Native `dir="rtl"` keyboard navigation & screen-reader parity | Strongest intl calendar/date/combobox RTL support (built for global locales) | Good modern RTL/focus management, fewer battle-tests |
| 3. Stack & Astryx fit | Completely unstyled; wraps StyleX/Tailwind cleanly with tiny footprint | Unstyled too, but hook/prop API is heavier to wrap with Astryx | Unstyled, React 19-first design |
| 4. Why choose it | Only add the exact 1 package missing from Astryx; widest AI/docs coverage & React 19 proof | Best if complex booking calendars/date-range pickers dominate Phase 2 | Cleanest modern API if Radix maintenance slows down |
| 5. Why not choose it | Less built-in intl calendar/date logic than React Aria | Steeper API complexity & heavier bundle for simple widgets | Newer release line; check LTS stability & fewer community audits |
| 6. Industry norm / verdict | Default React headless escape hatch — keep A as "1-widget-only" backup | Strong runner-up if Phase 2 booking needs rich Arabic calendars | Watchlist alternative |

---

## 3. Hosting & Live Subdomain Preview (Updated — Vercel Unavailable, Netlify Dropped)

Verified: Upstash is strictly a serverless data/infra layer (`Redis`, `QStash`, `Workflow`, `Vector`, `Ratelimit`, `Blob`) over HTTP — it does NOT host Next.js HTML/CSS/JS bundles.

| Criterion | A. Cloudflare Pages — Static Export (Recommended for Phase 1) | B. Cloudflare Workers + `@opennextjs/cloudflare` (SSR) | C. Upstash (Data Layer Only — Not a Web Host) |
|---|---|---|---|
| 1. Core strength | Unlimited free bandwidth, zero Worker size cap, zero adapter bugs, global CDN | Full Next.js 16 SSR, ISR, Server Actions, middleware on Cloudflare edge | HTTP serverless `Redis`, `QStash`/`Workflow`, `Vector`, `Ratelimit`, `Blob` |
| 2. Next.js 16 fit | Builds cleanly via `output: 'export'` for `[locale]/...` (`en`, `ar`, `fr`) + client-side search/filters | Supported via `@opennextjs/cloudflare` + `nodejs_compat` | N/A — cannot serve Next.js pages, React bundles, or static sites |
| 3. Free-tier limits | Unlimited requests & bandwidth; 500 builds/mo; no 3 MiB script limit | Free tier enforces 3 MiB compressed Worker script cap (Paid = $5/mo, 15 MiB) | Free tiers + K.'s existing Upstash credit (great for data/jobs/cache) |
| 4. Why choose it | Phase 1 hospital directory/profiles are pre-renderable; instant CF DNS subdomain + preview deploys; Phase 2 APIs plug in via tiny separate CF Worker or upgrade to B | Needed only if you require dynamic server-side middleware, SSR per request, or Server Actions on day 1 | Always use alongside A or B for caching, rate limiting, QStash reminders, and Blob media |
| 5. Why not choose it | No Next.js API routes / dynamic SSR inside the static bundle (Phase 2 needs a separate Worker or switch to B) | Next.js 16 + Astryx + Framer Motion + `next-intl` risks exceeding the 3 MiB free Worker script limit; extra adapter debugging | Cannot host the website itself |
| 6. Industry norm / verdict | Safest free zero-limit host for Phase 1 content/directory site — pick A + pair with C (Upstash) | Strong upgrade path for Phase 2 SSR (or $5/mo Workers Paid) | Required companion layer (not a hosting alternative) |

---

## 4. Free Database (Replacing Supabase; JSON First, Twofold Schema Now)

Twofold doctor model required from day one:
1. Department / Clinic / Service placement (many-to-many: `doctor_departments`)
2. Org Structure placement (tree/hierarchy: `org_positions` with `parent_position_id`, `role_title_en/ar/fr`, `is_medical_director`, e.g., Dr. Sherif Fam `Doc_Cd=233`)

| Criterion | A. `Neon Postgres` + Drizzle (Recommended) | B. `Cloudflare D1` (SQLite) + Drizzle | C. `Turso` (libSQL/SQLite) + Drizzle |
|---|---|---|---|
| 1. Core strength | True serverless Postgres, scale-to-zero, PR database branching | Edge SQLite inside Cloudflare free tier, ultra-low read latency | Distributed SQLite over HTTP, embedded replicas & branching |
| 2. Free tier & longevity | Generous free tier (compute hours + storage), no pausing trap like Supabase | Free tier bundled with Cloudflare account | Generous free tier, generous row reads/writes |
| 3. Twofold schema fit | Best: recursive CTEs (`WITH RECURSIVE`), real FKs, enums, JSONB, Arabic FTS/trigram | Handles joins & CTEs, weaker JSON/FTS/enum tooling (SQLite) | Handles joins & CTEs, SQLite limitations on complex scheduling |
| 4. Why choose it | Standard Postgres (zero lock-in), native Vercel integration, pairs with Upstash Redis | Lowest latency if moving hosting to Cloudflare Workers | Easy HTTP client from Vercel without connection poolers |
| 5. Why not choose it | Small cold-start wake latency on free tier (mitigated by Upstash Redis cache) | Tied to Cloudflare Workers runtime; awkward from Vercel | Smaller Postgres-tool ecosystem; SQLite concurrency limits |
| 6. Industry norm / verdict | Default free serverless Postgres replacing Supabase — pick A (JSON adapter in Phase 1, swap cleanly in Phase 2) | Strong if moving whole stack to Cloudflare | Good lightweight SQLite alternative |

---

## Upstash & Cloudflare Parity Note
- Confirmed parity with `hex-expan` / `hex-diva`: keep `@upstash/redis` (cache/sessions/search), `@upstash/qstash` (async scrape refresh / booking reminders), `@upstash/ratelimit` (public form protection), and `@upstash/blob` or Cloudflare R2 (doctor portraits & contractor logos). Phase 1 uses local/static JSON + assets first; Upstash wires cleanly behind the adapter seam in Phase 2.
