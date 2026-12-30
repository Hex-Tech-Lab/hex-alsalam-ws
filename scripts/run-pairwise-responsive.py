#!/usr/bin/env python3
"""
Pairwise responsive + RTL + theme + breadcrumb + scroll-state verifier.
Uses Microsoft PICT (/usr/local/bin/pict) to generate the minimal covering matrix
and Playwright + system Chrome to test every tuple against a live or local URL.
"""
import json
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1] if len(sys.argv) > 1 else "https://alsalam.getvintel.com"
CACHE_BUST = sys.argv[2] if len(sys.argv) > 2 else ""
MODEL_PATH = Path("tests/pairwise/responsive-matrix.pict")
OUT_DIR = Path("docs/for_sharing")
OUT_DIR.mkdir(parents=True, exist_ok=True)

VIEWPORTS = {
    "mobile_390x844": (390, 844),
    "tablet_768x1024": (768, 1024),
    "tablet_land_1024x768": (1024, 768),
    "desktop_1440x900": (1440, 900),
    "wide_1920x1080": (1920, 1080),
}

def route_url(route: str, locale: str) -> str:
    suffix = f"?v={CACHE_BUST}" if CACHE_BUST else ""
    if route == "home":
        return f"{BASE_URL}/{locale}/{suffix}"
    if route == "doctor_200":
        return f"{BASE_URL}/{locale}/doctors/200/{suffix}"
    if route == "clinic_1":
        return f"{BASE_URL}/{locale}/departments/1/{suffix}"
    if route == "service_121":
        return f"{BASE_URL}/{locale}/departments/121/{suffix}"
    if route == "admin_schedules":
        return f"{BASE_URL}/admin/schedules/{suffix}"
    raise ValueError(f"Unknown route: {route}")

# Generate pairwise tuples via /usr/local/bin/pict
pict_bin = "/usr/local/bin/pict"
raw = subprocess.check_output([pict_bin, str(MODEL_PATH)], text=True).strip().splitlines()
headers = raw[0].split("\t")
cases = [dict(zip(headers, line.split("\t"))) for line in raw[1:]]

print(f"PICT generated {len(cases)} pairwise cases from {MODEL_PATH}")

chrome_bin = "/usr/bin/google-chrome" if Path("/usr/bin/google-chrome").exists() else None
report = {"base_url": BASE_URL, "cases": len(cases), "failures": [], "results": []}

with sync_playwright() as p:
    launch_kwargs = {"headless": True}
    if chrome_bin:
        launch_kwargs["executable_path"] = chrome_bin
    browser = p.chromium.launch(**launch_kwargs)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()

    # Track errors per case
    current_errors = []
    page.on("pageerror", lambda e: current_errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: current_errors.append(f"console.error: {m.text}") if m.type == "error" else None)

    for idx, c in enumerate(cases, 1):
        vp_name = c["Viewport"]
        w, h = VIEWPORTS[vp_name]
        locale = c["Locale"]
        theme = c["Theme"]
        route = c["Route"]
        url = route_url(route, locale)
        current_errors.clear()

        page.set_viewport_size({"width": w, "height": h})
        resp = page.goto(url, wait_until="networkidle", timeout=45000)
        status = resp.status if resp else 0

        # Apply desired theme explicitly & persist via localStorage like user toggle
        page.evaluate("""(t) => {
            try { localStorage.setItem('alsalam-theme', t); } catch {}
            document.documentElement.classList.toggle('dark', t === 'dark');
        }""", theme)
        page.wait_for_timeout(300)

        metrics = page.evaluate("""() => {
            const doc = document.documentElement;
            const bc = document.querySelector('nav[aria-label] ol');
            const imgs = [...document.querySelectorAll('img')].filter(i => {
                const r = i.getBoundingClientRect();
                return r.top < window.innerHeight && r.width > 0;
            });
            const brokenImgs = imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.src);
            return {
                scrollW: doc.scrollWidth,
                clientW: doc.clientWidth,
                dir: doc.dir,
                isDark: doc.classList.contains('dark'),
                hasBreadcrumb: Boolean(bc && bc.children.length >= 2),
                brokenImgs,
            };
        }""")

        overflow = metrics["scrollW"] > metrics["clientW"] + 1
        expect_bc = route != "home"
        bc_ok = (not expect_bc) or metrics["hasBreadcrumb"]
        dir_ok = (route == "admin_schedules") or ((metrics["dir"] == "rtl") == (locale == "ar"))
        theme_ok = metrics["isDark"] == (theme == "dark")

        ok = (
            status == 200
            and not overflow
            and bc_ok
            and dir_ok
            and theme_ok
            and len(metrics["brokenImgs"]) == 0
            and len(current_errors) == 0
        )
        entry = {
            "idx": idx,
            "viewport": vp_name,
            "locale": locale,
            "theme": theme,
            "route": route,
            "status": status,
            "overflow": overflow,
            "scrollW": metrics["scrollW"],
            "clientW": metrics["clientW"],
            "dir_ok": dir_ok,
            "theme_ok": theme_ok,
            "bc_ok": bc_ok,
            "broken_imgs": metrics["brokenImgs"],
            "errors": list(current_errors),
            "ok": ok,
        }
        report["results"].append(entry)
        tag = "PASS" if ok else "FAIL"
        print(f"  [{idx:02d}/{len(cases)}] {tag} {vp_name:20s} {locale} {theme:5s} {route:16s} w={metrics['scrollW']}/{metrics['clientW']} bc={bc_ok} errs={len(current_errors)}")
        if not ok:
            report["failures"].append(entry)

    # Extra functional check: scroll & filter state restoration on /en/ reload
    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(f"{BASE_URL}/en/?v={CACHE_BUST}" if CACHE_BUST else f"{BASE_URL}/en/", wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(400)
    page.evaluate("() => window.scrollTo({ top: 1400, behavior: 'instant' })")
    page.wait_for_timeout(400)
    # Reload and check scroll restored near 1400
    page.reload(wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(700)
    restored_y = page.evaluate("() => Math.round(window.scrollY)")
    report["scroll_restore_y"] = restored_y
    report["scroll_restore_ok"] = restored_y >= 1000
    print(f"  [STATE] scroll_restore_y={restored_y} ok={report['scroll_restore_ok']}")

    # Capture 3 key Pass 8 verification screenshots
    for name, u, vp, t in [
        ("pass8_ar_tablet_home.png", route_url("home", "ar"), (768, 1024), "light"),
        ("pass8_en_doc200_breadcrumbs_dark.png", route_url("doctor_200", "en"), (1440, 900), "dark"),
        ("pass8_ar_clinic1_mobile.png", route_url("clinic_1", "ar"), (390, 844), "light"),
    ]:
        page.set_viewport_size({"width": vp[0], "height": vp[1]})
        page.goto(u, wait_until="networkidle", timeout=45000)
        page.evaluate("""(th) => {
            try { localStorage.setItem('alsalam-theme', th); } catch {}
            document.documentElement.classList.toggle('dark', th === 'dark');
        }""", t)
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT_DIR / name))

    browser.close()

out_json = OUT_DIR / "pass8_pairwise_report.json"
out_json.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(f"\nReport saved: {out_json} | Failures: {len(report['failures'])} | ScrollRestore: {report['scroll_restore_ok']}")
if report["failures"] or not report["scroll_restore_ok"]:
    sys.exit(1)
