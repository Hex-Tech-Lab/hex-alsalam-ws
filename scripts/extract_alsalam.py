#!/usr/bin/env python3
"""Polite bilingual (EN/AR) extractor for alsalamhospital.org.

Saves raw HTML under gitignored data/raw/ and emits clean structured JSON
under src/infrastructure/data/.

Doctor sampling (Phase 1):
- All 200 unique doctor index cards (EN + AR, deduplicated).
- 36-doctor stratified dispersion deep scrape (Doctor_One EN + AR):
  * Proportional allocation across all 8 Doc_Cd 100-bins (min 3/bin)
  * Balanced across photo vs empty placeholder (~70/30 matching 141/63)
  * Pinned: Doc_Cd=754 (reference), Doc_Cd=0 (edge case), Doc_Cd=233 (Dr. Sherif Fam)
"""
from __future__ import annotations

import datetime as dt
import html as html_lib
import json
import math
import pathlib
import posixpath
import re
import time
import urllib.request
from collections import Counter, defaultdict

BASE = "https://www.alsalamhospital.org"
ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
OUT_DIR = ROOT / "packages" / "domain" / "src" / "data"
PINNED_DOCS = [0, 233, 754]
TARGET_DEEP_SAMPLE = 36
REQUEST_DELAY_S = 0.25


def utc_now_ms() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


def fetch(path: str, cache_name: str) -> str:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    cache_path = RAW_DIR / cache_name
    if cache_path.exists():
        return cache_path.read_text(encoding="utf-8", errors="replace")
    url = f"{BASE}{path}"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "hex-alsalam-ws-research/0.1 (+https://github.com/Hex-Tech-Lab/hex-alsalam-ws)"
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        body = resp.read().decode("utf-8", errors="replace")
    cache_path.write_text(body, encoding="utf-8")
    time.sleep(REQUEST_DELAY_S)
    return body


def strip_tags(raw: str) -> str:
    cleaned = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
    cleaned = re.sub(r"<br\s*/?>", "\n", cleaned, flags=re.I)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = html_lib.unescape(cleaned)
    cleaned = cleaned.replace("\xa0", " ")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n\s*\n+", "\n", cleaned)
    return cleaned.strip()


def clean_line(raw: str) -> str:
    return re.sub(r"\s+", " ", strip_tags(raw)).strip()


def abs_url(path: str) -> str:
    path = html_lib.unescape(path).strip().strip("'\"")
    if not path:
        return ""
    if path.startswith("http"):
        return path
    normalized = posixpath.normpath("/" + path.lstrip("/"))
    return f"{BASE}{normalized}"


def parse_departments(dep_type: str, lang: str) -> list[dict]:
    body = fetch(f"/Departs?Lang={lang}&Dep_Type={dep_type}", f"departs_{dep_type}_{lang}.html")
    # Split on card blocks containing Depart_One links
    chunks = re.split(r"(?=<div[^>]+class=\"[^\"]*(?:col-lg-|as-inner-card|text-box-02)[^\"]*\")", body)
    by_id: dict[int, dict] = {}
    for ch in chunks:
        m = re.search(r"Depart_One\?[^\"'<> ]*Dep_Cd=(\d+)", ch, re.I)
        if not m:
            continue
        dep_cd = int(m.group(1))
        if dep_cd in by_id:
            continue
        title_m = re.search(r"<h[2-5][^>]*>(.*?)</h[2-5]>", ch, re.S | re.I)
        desc_m = re.search(r"<p[^>]*>(.*?)</p>", ch, re.S | re.I)
        img_m = re.search(r"(?:src=[\"']|background-image:\s*url\()([^\"')]+(?:Pict/Dep|assets/img)[^\"')]*)", ch, re.I)
        title = clean_line(title_m.group(1)) if title_m else ""
        if not title:
            continue
        by_id[dep_cd] = {
            "depCd": dep_cd,
            "type": "clinic" if dep_type == "C" else "service",
            "title": title,
            "summary": clean_line(desc_m.group(1)) if desc_m else "",
            "imageUrl": abs_url(img_m.group(1)) if img_m else "",
            "sourceUrl": f"{BASE}/Depart_One?Lang={lang}&Dep_Cd={dep_cd}",
        }
    return [by_id[k] for k in sorted(by_id)]


def parse_contractors(lang: str) -> list[dict]:
    body = fetch(f"/Contracts?Lang={lang}", f"contracts_{lang}.html")
    # Extract headings + nearby logo image
    items = []
    blocks = re.split(r"(?=<div[^>]+class=\"[^\"]*col-(?:lg|md|sm|xl)-)", body)
    seen = set()
    for blk in blocks:
        h = re.search(r"<h[3-5][^>]*>(.*?)</h[3-5]>", blk, re.S | re.I)
        img = re.search(r"(/Pict/Cont/[^\"') >]+)", blk, re.I)
        if not h or not img:
            continue
        name = clean_line(h.group(1))
        logo = abs_url(img.group(1))
        key = (name.lower(), logo)
        if not name or key in seen:
            continue
        seen.add(key)
        items.append({"name": name, "logoUrl": logo})
    return items


def parse_doctors_index(lang: str) -> list[dict]:
    body = fetch(f"/Doctors?Lang={lang}", f"doctors_index_{lang}.html")
    pattern = re.compile(
        r"<div[^>]*class=\"[^\"]*grid-item[^\"]*\"[^>]*id=(\d+)[^>]*>(.*?)(?=<div[^>]*class=\"[^\"]*grid-item[^\"]*\"[^>]*id=\d+|</section>|$)",
        re.S | re.I,
    )
    by_id: dict[int, dict] = {}
    dup_ids: list[int] = []
    for m in pattern.finditer(body):
        doc_cd = int(m.group(1))
        card = m.group(2)
        if doc_cd in by_id:
            dup_ids.append(doc_cd)
            continue
        img_m = re.search(r"background-image:\s*url\(([^)]+)\)", card, re.I)
        img_path = img_m.group(1).strip().strip("'\"") if img_m else ""
        has_photo = bool(img_path) and "empty" not in img_path.lower()
        name_m = re.search(r"<h4[^>]*>(.*?)</h4>", card, re.S | re.I)
        # Subtitle sits after </h4> and before the Read More <a>
        post_h4 = card.split("</h4>", 1)[1] if "</h4>" in card else ""
        subtitle_part = re.split(r"<a\s", post_h4, maxsplit=1)[0]
        subtitle = clean_line(subtitle_part)
        by_id[doc_cd] = {
            "docCd": doc_cd,
            "name": clean_line(name_m.group(1)) if name_m else f"Doctor {doc_cd}",
            "title": subtitle,
            "imageUrl": abs_url(img_path) if img_path else "",
            "hasRealPhoto": has_photo,
            "sourceUrl": f"{BASE}/Doctor_One?Lang={lang}&Doc_Cd={doc_cd}",
            "depGrp": [],
        }

    # Enrich Dep_Grp membership (1, 2, 3)
    for grp in (1, 2, 3):
        gbody = fetch(f"/Doctors?Lang={lang}&Dep_Grp={grp}", f"doctors_grp{grp}_{lang}.html")
        for gid_str in set(re.findall(r"Doc_Cd=(\d+)", gbody, re.I)):
            gid = int(gid_str)
            if gid in by_id and grp not in by_id[gid]["depGrp"]:
                by_id[gid]["depGrp"].append(grp)
    for rec in by_id.values():
        rec["depGrp"].sort()

    return [by_id[k] for k in sorted(by_id)]


def stratified_sample(index_en: list[dict], target: int = TARGET_DEEP_SAMPLE) -> list[int]:
    by_bin: dict[int, list[dict]] = defaultdict(list)
    for d in index_en:
        by_bin[(d["docCd"] // 100) * 100].append(d)

    total = len(index_en)
    bins_sorted = sorted(by_bin.keys())
    quotas: dict[int, int] = {}
    for b in bins_sorted:
        quotas[b] = max(3, round(target * len(by_bin[b]) / total))
    # Adjust total to hit target exactly by trimming/adding largest bins
    while sum(quotas.values()) > target:
        largest = max((b for b in bins_sorted if quotas[b] > 3), key=lambda x: quotas[x])
        quotas[largest] -= 1
    while sum(quotas.values()) < target:
        largest = max(bins_sorted, key=lambda x: len(by_bin[x]) - quotas[x])
        quotas[largest] += 1

    selected: list[int] = [p for p in PINNED_DOCS if any(d["docCd"] == p for d in index_en)]
    selected_set = set(selected)

    for b in bins_sorted:
        pool = sorted(by_bin[b], key=lambda x: x["docCd"])
        already = [d["docCd"] for d in pool if d["docCd"] in selected_set]
        need = max(0, quotas[b] - len(already))
        if need == 0:
            continue
        remaining = [d for d in pool if d["docCd"] not in selected_set]
        # Prefer covering both photo and placeholder states and even spacing across bin
        photos = [d for d in remaining if d["hasRealPhoto"]]
        empties = [d for d in remaining if not d["hasRealPhoto"]]
        want_photos = min(len(photos), max(1, round(need * 0.7)) if photos else 0)
        want_empties = min(len(empties), need - want_photos)
        while want_photos + want_empties < need:
            if want_photos < len(photos):
                want_photos += 1
            elif want_empties < len(empties):
                want_empties += 1
            else:
                break

        def pick_even(arr: list[dict], k: int) -> list[int]:
            if k <= 0 or not arr:
                return []
            if k >= len(arr):
                return [x["docCd"] for x in arr]
            if k == 1:
                return [arr[len(arr) // 2]["docCd"]]
            idxs = [round(i * (len(arr) - 1) / (k - 1)) for i in range(k)]
            return [arr[i]["docCd"] for i in dict.fromkeys(idxs)]

        for cid in pick_even(photos, want_photos) + pick_even(empties, want_empties):
            if cid not in selected_set:
                selected.append(cid)
                selected_set.add(cid)

    return sorted(selected)


def parse_doctor_detail(doc_cd: int, lang: str) -> dict:
    body = fetch(f"/Doctor_One?Lang={lang}&Doc_Cd={doc_cd}", f"doctor_{doc_cd}_{lang}.html")
    # Schedule table rows
    schedule = []
    tbl_m = re.search(r"<table[^>]*>(.*?)</table>", body, re.S | re.I)
    if tbl_m:
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", tbl_m.group(1), re.S | re.I):
            cells = [clean_line(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
            if cells and any(cells):
                schedule.append(cells)

    # Extract main doctor profile section (avoid header/footer noise)
    main_m = re.search(
        r"<h[2-4][^>]*>([^<]*(?:Dr\.|د\.|د/|أ\.د|ا\.د|بروفيسور|أستاذ|دكتور)[^<]*)</h[2-4]>(.*?)(?:<footer|</main>|<section[^>]*footer)",
        body,
        re.S | re.I,
    )
    if not main_m:
        # Fallback: first heading inside main content after </header> or <body>
        content_body = body.split("</header>", 1)[1] if "</header>" in body else body
        main_m = re.search(
            r"<h[2-4][^>]*>([^<]{4,120})</h[2-4]>(.*?)(?:<footer|</main>|<section[^>]*footer)",
            content_body,
            re.S | re.I,
        )
    bio_lines: list[str] = []
    heading = ""
    if main_m:
        heading = clean_line(main_m.group(1))
        chunk = re.sub(r"<table[^>]*>.*?</table>", " ", main_m.group(2), flags=re.S | re.I)
        chunk = re.sub(r"<form[^>]*>.*?</form>", " ", chunk, flags=re.S | re.I)
        for p in re.findall(r"<(?:p|li|h[3-5])[^>]*>(.*?)</(?:p|li|h[3-5])>", chunk, re.S | re.I):
            txt = clean_line(p)
            if txt and len(txt) > 3 and "15745" not in txt and "Syria St" not in txt and "المهندسين" not in txt and "alsalamhospital" not in txt.lower():
                if txt not in bio_lines:
                    bio_lines.append(txt)

    img_m = re.search(r"(/Pict/Doc/[^\"') >]+)", body, re.I)
    img_url = abs_url(img_m.group(1)) if img_m else ""
    has_photo = bool(img_url) and "empty" not in img_url.lower()

    return {
        "docCd": doc_cd,
        "heading": heading,
        "imageUrl": img_url,
        "hasRealPhoto": has_photo,
        "bioLines": bio_lines[:12],
        "scheduleRows": schedule,
        "sourceUrl": f"{BASE}/Doctor_One?Lang={lang}&Doc_Cd={doc_cd}",
    }


def parse_faqs() -> list[dict]:
    body = fetch("/Faqs", "faqs.html")
    faqs = []
    # Capture accordion headings/bodies or h3/h4 + p
    for q, a in re.findall(r"<button[^>]*>(.*?)</button>.*?<div[^>]*class=\"[^\"]*accordion-body[^\"]*\"[^>]*>(.*?)</div>", body, re.S | re.I):
        qt, at = clean_line(q), clean_line(a)
        if qt and at:
            faqs.append({"question": qt, "answer": at})
    if not faqs:
        for q, a in re.findall(r"<h[3-5][^>]*>(.*?)</h[3-5]>\s*<p[^>]*>(.*?)</p>", body, re.S | re.I):
            qt, at = clean_line(q), clean_line(a)
            if qt and at and len(qt) > 8:
                faqs.append({"question": qt, "answer": at})
    return faqs


def parse_about(lang: str) -> list[str]:
    body = fetch(f"/About?Lang={lang}", f"about_{lang}.html")
    paras = []
    for p in re.findall(r"<p[^>]*>(.*?)</p>", body, re.S | re.I):
        t = clean_line(p)
        if t and len(t) > 25 and "copyright" not in t.lower() and "all rights" not in t.lower():
            if t not in paras:
                paras.append(t)
    return paras[:12]


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    extracted_at = utc_now_ms()

    print("1/6 Extracting clinics & services (EN/AR)...")
    clinics_en = parse_departments("C", "en")
    clinics_ar = {d["depCd"]: d for d in parse_departments("C", "ar")}
    services_en = parse_departments("S", "en")
    services_ar = {d["depCd"]: d for d in parse_departments("S", "ar")}

    departments = []
    for item in clinics_en + services_en:
        ar = (clinics_ar if item["type"] == "clinic" else services_ar).get(item["depCd"], {})
        departments.append({
            "depCd": item["depCd"],
            "type": item["type"],
            "imageUrl": item["imageUrl"],
            "title": {"en": item["title"], "ar": ar.get("title", item["title"])},
            "summary": {"en": item["summary"], "ar": ar.get("summary", item["summary"])},
            "sourceUrl": {"en": item["sourceUrl"], "ar": ar.get("sourceUrl", "")},
        })

    print(f"   -> {len(clinics_en)} clinics, {len(services_en)} services")

    print("2/6 Extracting insurance contractors (EN/AR)...")
    cont_en = parse_contractors("en")
    cont_ar = parse_contractors("ar")
    ar_by_logo = {c["logoUrl"]: c["name"] for c in cont_ar}
    contractors = [
        {
            "slug": re.sub(r"[^a-z0-9]+", "-", c["name"].lower()).strip("-"),
            "logoUrl": c["logoUrl"],
            "name": {"en": c["name"], "ar": ar_by_logo.get(c["logoUrl"], c["name"])},
        }
        for c in cont_en
    ]
    print(f"   -> {len(contractors)} contractors")

    print("3/6 Extracting all doctor index cards (EN/AR)...")
    docs_en = parse_doctors_index("en")
    docs_ar = {d["docCd"]: d for d in parse_doctors_index("ar")}
    doctors_index = []
    for d in docs_en:
        ar = docs_ar.get(d["docCd"], {})
        doctors_index.append({
            "docCd": d["docCd"],
            "name": {"en": d["name"], "ar": ar.get("name", d["name"])},
            "title": {"en": d["title"], "ar": ar.get("title", d["title"])},
            "imageUrl": d["imageUrl"],
            "hasRealPhoto": d["hasRealPhoto"],
            "depGrp": d["depGrp"],
            "sourceUrl": {"en": d["sourceUrl"], "ar": ar.get("sourceUrl", "")},
        })
    print(f"   -> {len(doctors_index)} unique doctor index cards")

    print("4/6 Selecting 36-doctor stratified dispersion sample...")
    sample_ids = stratified_sample(docs_en, TARGET_DEEP_SAMPLE)
    bins = Counter((i // 100) * 100 for i in sample_ids)
    photo_cnt = sum(1 for d in doctors_index if d["docCd"] in set(sample_ids) and d["hasRealPhoto"])
    print(f"   -> {len(sample_ids)} selected | bins={dict(sorted(bins.items()))} | realPhotos={photo_cnt}/{len(sample_ids)} | pinnedPresent={[p for p in PINNED_DOCS if p in sample_ids]}")

    print("5/6 Deep-fetching stratified Doctor_One profiles (EN/AR)...")
    doctors_deep = []
    for idx, doc_cd in enumerate(sample_ids, 1):
        en_d = parse_doctor_detail(doc_cd, "en")
        ar_d = parse_doctor_detail(doc_cd, "ar")
        heading_ar = ar_d["heading"]
        if not heading_ar or "مواعيد" in heading_ar:
            idx_match = next((x for x in doctors_index if x["docCd"] == doc_cd), None)
            if idx_match:
                heading_ar = idx_match["name"]["ar"]
        doctors_deep.append({
            "docCd": doc_cd,
            "pinned": doc_cd in PINNED_DOCS,
            "hasRealPhoto": en_d["hasRealPhoto"],
            "imageUrl": en_d["imageUrl"],
            "heading": {"en": en_d["heading"], "ar": heading_ar},
            "bioLines": {"en": en_d["bioLines"], "ar": ar_d["bioLines"]},
            "scheduleRows": {"en": en_d["scheduleRows"], "ar": ar_d["scheduleRows"]},
            "sourceUrl": {"en": en_d["sourceUrl"], "ar": ar_d["sourceUrl"]},
        })
        if idx % 12 == 0 or idx == len(sample_ids):
            print(f"   ... {idx}/{len(sample_ids)} fetched")

    print("6/6 Extracting site info, about, FAQs...")
    faqs = parse_faqs()
    site = {
        "extractedAtUtc": extracted_at,
        "sourceBaseUrl": BASE,
        "hotline": "15745",
        "address": {
            "en": "3 Syria St., El Mohandeseen, Giza, Egypt",
            "ar": "3 شارع سوريا، المهندسين، الجيزة، مصر",
            "fr": "3 rue Syria, El Mohandeseen, Gizeh, Égypte",
        },
        "email": "info@alsalamhospital.org",
        "facebook": "https://www.facebook.com/AlSalamHospitalMohandeseen",
        "about": {
            "en": parse_about("en"),
            "ar": parse_about("ar"),
        },
        "faqs": faqs,
        "stats": {
            "clinics": len(clinics_en),
            "services": len(services_en),
            "contractors": len(contractors),
            "doctorsIndex": len(doctors_index),
            "doctorsDeepSample": len(doctors_deep),
            "sampleBinCounts": dict(sorted(bins.items())),
            "sampleRealPhotos": photo_cnt,
            "samplePinnedDocCds": PINNED_DOCS,
        },
    }

    (OUT_DIR / "departments.json").write_text(json.dumps(departments, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "contractors.json").write_text(json.dumps(contractors, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "doctors-index.json").write_text(json.dumps(doctors_index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "doctors-deep.json").write_text(json.dumps(doctors_deep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_DIR / "site.json").write_text(json.dumps(site, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("DONE! Emitted JSON files to", OUT_DIR)


if __name__ == "__main__":
    main()
