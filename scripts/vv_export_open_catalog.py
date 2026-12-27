#!/usr/bin/env python3
"""Download the public, separate Verified Vegan Open Facts-derived catalog layers.

GET only; uses the publishable key already embedded in the public app. Never
uses an account token, a service key, or a private/approved user-data table.
"""
import argparse
import gzip
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler

BASE = "https://bluaqqfcsjudoiaxkbjn.supabase.co"
LICENSE = "https://opendatacommons.org/licenses/odbl/1-0/"
PROJECTS = {
    "food": "Open Food Facts — https://world.openfoodfacts.org/",
    "beauty": "Open Beauty Facts — https://world.openbeautyfacts.org/",
    "petfood": "Open Pet Food Facts — https://world.openpetfoodfacts.org/",
    "product": "Open Products Facts — https://world.openproductsfacts.org/",
}
TABLES = {
    "vv_bulk_off": (
        "code,name,brand,category,ingredients,country,url,image,source_date,product_type,label_language",
        ("code", "country"),
    ),
    "vv_catalog_identity": (
        "code,name,brand,product_type,label_language,source_url,source_date,country",
        ("code",),
    ),
    "vv_live_open_evidence": (
        "code,name,brand,product_type,source_url,ingredients_text,label_language,label_observed_at,source_modified_at,allergens_tags,traces_tags,analysis_tags,photo_url,photo_license,photo_observed_at,screen_status,screen_reasons,screen_warnings,screen_version,screened_at,conflict,conflict_reason,conflicting_label,conflict_at,created_at,updated_at",
        ("code",),
    ),
    "vv_catalog_identity_photo": (
        "code,identity_name,identity_brand,identity_source_url,photo_url,photo_source,photo_license",
        ("code",),
    ),
}
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def read_public_key(app):
    match = re.search(r"const BASE='https://bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'", app.read_text(encoding="utf-8"))
    if not match:
        raise ValueError("Public app configuration did not match; do not substitute a private key.")
    return match.group(1)

def key_of(table, row):
    keys = TABLES[table][1]
    values = tuple(row[k] for k in keys)
    if not isinstance(values[0], str) or not re.fullmatch(r"[0-9]{8,14}", values[0]):
        raise ValueError("Invalid code cursor")
    if len(values) == 2 and (not isinstance(values[1], str) or not re.fullmatch(r"[a-z0-9:_-]+", values[1])):
        raise ValueError("Invalid country cursor")
    return values

def page_params(table, cursor=None, limit=1000):
    cols, keys = TABLES[table]
    params = {"select": cols, "order": ",".join(k+".asc" for k in keys), "limit": str(limit)}
    if cursor is not None:
        key_of(table, dict(zip(keys, cursor)))
        if len(keys) == 1:
            params["code"] = "gt." + cursor[0]
        else:
            code, country = cursor
            params["or"] = f"(code.gt.{code},and(code.eq.{code},country.gt.{country}))"
    return params

def fetch_page(table, key, cursor, limit=1000):
    if not key.startswith("sb_publishable_"):
        raise ValueError("Only a public publishable key is allowed")
    url = BASE + "/rest/v1/" + table + "?" + urlencode(page_params(table, cursor, limit))
    request = Request(url, headers={"apikey": key, "Accept": "application/json", "User-Agent": "VerifiedVegan-open-data-export/1.0"}, method="GET")
    with build_opener(NoRedirect()).open(request, timeout=60) as response:
        result = json.load(response)
    if not isinstance(result, list):
        raise ValueError("Expected a JSON row array")
    return result

def export_rows(table, get_page, pause=time.sleep, limit=1000):
    cursor = None
    page_ends = set()
    while True:
        rows = get_page(table, cursor, limit)
        if not rows:
            return
        seen = set()
        for original in rows:
            row = dict(original)
            k = key_of(table, row)
            if k == cursor or k in seen:
                raise ValueError("Duplicate or non-advancing export page")
            seen.add(k)
            # Link references are not binary images. Do not redistribute
            # unrelated/private package-photo URLs with the open derivative.
            if table == "vv_bulk_off" and row.get("image"):
                image = urlsplit(row["image"])
                if image.scheme != "https" or image.netloc != "images.openfoodfacts.org":
                    row["image"] = None
            yield row
        new_cursor = key_of(table, rows[-1])
        if new_cursor == cursor or new_cursor in page_ends:
            raise ValueError("Cursor did not advance")
        page_ends.add(new_cursor)
        cursor = new_cursor
        # Keep reading until empty: an API row cap can make a page shorter
        # than requested. No concurrent readers or unbounded automatic retries.
        pause(0.15)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True, help="New directory for gzip JSONL and source manifest")
    parser.add_argument("--app", type=Path, default=Path(__file__).resolve().parent.parent/"index.html")
    parser.add_argument("--table", choices=TABLES, action="append", help="Optional specific public layer")
    args = parser.parse_args()
    key = read_public_key(args.app)
    args.out.mkdir(parents=True, exist_ok=False)
    started = datetime.now(timezone.utc).isoformat()
    counts = {}
    for table in dict.fromkeys(args.table or TABLES):
        path = args.out / (table + ".jsonl.gz")
        tmp = args.out / (table + ".jsonl.gz.partial")
        count = 0
        with gzip.open(tmp, "wt", encoding="utf-8") as file:
            for row in export_rows(table, lambda t, c, l: fetch_page(t, key, c, l)):
                file.write(json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n")
                count += 1
        tmp.replace(path)
        counts[table] = count
        print(f"{table}: {count} records", file=sys.stderr)
    manifest = {
        "database_license": "ODbL 1.0", "license_uri": LICENSE,
        "attribution": PROJECTS,
        "started_utc": started, "finished_utc": datetime.now(timezone.utc).isoformat(),
        "rows": counts, "live_export": True,
        "notes": [
            "Open Facts-derived records only, not a public export of accounts or administrator-approved private records.",
            "This reads continuously updated data; a concurrent catalog insert behind the pagination cursor may appear only on a later export. It is not an atomic historical snapshot.",
            "Photo metadata includes links, not image files; respect each image's separate license and third-party rights. Non-Open Food Facts image URLs in bulk rows are omitted.",
            "A missing ingredient list is not proof of vegan status."
        ]
    }
    (args.out/"LICENSE-AND-SOURCES.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

if __name__ == "__main__":
    main()
