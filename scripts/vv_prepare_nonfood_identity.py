#!/usr/bin/env python3
"""Review-only projection of a freshly produced non-food preview to identity storage."""
import csv
import json
import re
import sys
from pathlib import Path

PROJECTS = {"beauty":"openbeautyfacts","product":"openproductsfacts","petfood":"openpetfoodfacts"}
FIELDS = ("code","source_code","product_type","name","brand","category","ingredients","materials","language","image_url","source_url","source_name","source_data_license","image_license","status")
OUT_FIELDS = ("code","name","brand","product_type","label_language","source_url","source_date","country")
TEST_CAP = 1000
ABSENT = {"unknown","unknown product","unknown brand","unbranded","none","n a","na","not available","not specified","unnamed","null","undefined","tbd"}
csv.field_size_limit(16*1024*1024)

def canonical(raw):
    if not isinstance(raw,str) or not re.fullmatch(r"[0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14}",raw) or not int(raw):
        return ""
    if (sum(int(v)*(3 if i%2==0 else 1) for i,v in enumerate(reversed(raw[:-1])))+int(raw[-1]))%10:
        return ""
    return raw.zfill(14)

def informative(value,max_length):
    return isinstance(value,str) and value.strip()==value and 1<=len(value)<=max_length and not re.search(r"[\x00-\x1f\x7f-\x9f]",value) and any(c.isalnum() for c in value) and re.sub(r"[^\w]+"," ",value.casefold()).strip() not in ABSENT

def allowed_export(domain,url):
    return url in {
        f"https://static.{domain}.org/data/{domain}-products.jsonl.gz",
        f"https://static.{domain}.org/data/en.{domain}.org.products.csv.gz",
        f"https://world.{domain}.org/data/en.{domain}.org.products.csv",
        f"https://fr.{domain}.org/data/fr.{domain}.org.products.csv",
    }

def project(row,kind):
    domain=PROJECTS[kind]
    key=canonical(row["source_code"])
    if not key or key!=row["code"] or row["product_type"]!=kind or row["source_name"]!=domain or row["status"]!="Needs Verification":
        raise ValueError("invalid code, type, source or status")
    if row["source_url"]!=f"https://world.{domain}.org/product/{row['source_code']}" or not informative(row["name"],300) or not informative(row["brand"],200):
        raise ValueError("invalid source URL or identity")
    # Do not infer label language from translated ingredients. Do not invent
    # source date/country or import ingredient/material/vegan claims or photos.
    return dict(code=key,name=row["name"],brand=row["brand"],product_type=kind,label_language="",source_url=row["source_url"],source_date="",country="")

def prepare(folder,existing,output,cap=TEST_CAP):
    folder=Path(folder); output=Path(output)
    if type(cap) is not int or not 1<=cap<=TEST_CAP:
        raise ValueError("new non-food path limited to first controlled 1000 identities")
    report=json.loads((folder/"summary.json").read_text())
    if report.get("complete_source_set") is not True or type(report.get("partial_candidates_held")) is not int or report["partial_candidates_held"]!=0:
        raise ValueError("fresh complete-source preview required; incomplete or legacy artifacts held")
    sources=report["sources"]
    if set(sources)!=set(PROJECTS):
        raise ValueError("all three independent exports required to screen cross-project conflicts")
    for kind,domain in PROJECTS.items():
        info=sources[kind]
        if not allowed_export(domain,info["download"]) or type(info["counts"]["source_rows"]) is not int or info["counts"]["source_rows"]<=0 or type(info["new_unique_barcodes"]) is not int or info["new_unique_barcodes"]<0:
            raise ValueError("missing or untrusted official source completeness evidence")
    known=set(Path(existing).read_text().splitlines())
    seen=set(); candidates=[]
    for kind in PROJECTS:
        count=0
        with (folder/(kind+"-identity-preview.csv")).open(newline="",encoding="utf-8") as f:
            reader=csv.DictReader(f,strict=True)
            if tuple(reader.fieldnames or ())!=FIELDS:
                raise ValueError("unexpected preview columns")
            for row in reader:
                if None in row or any(v is None for v in row.values()):
                    raise ValueError("malformed preview row")
                record=project(row,kind); key=record["code"];count+=1
                if key in seen:
                    raise ValueError("duplicate or conflicting canonical identity across preview lanes")
                seen.add(key)
                if key not in known:
                    candidates.append(record)
        if count!=sources[kind]["new_unique_barcodes"]:
            raise ValueError("preview count mismatch")
    if type(report["new_unique_barcodes"]) is not int or len(seen)!=report["new_unique_barcodes"]:
        raise ValueError("combined distinct count mismatch")
    candidates.sort(key=lambda r:r["code"])
    chosen=candidates[:cap]
    if output.exists():
        raise ValueError("output already exists; use a fresh controlled staging file")
    temp=output.with_suffix(output.suffix+".partial")
    if temp.exists():
        raise ValueError("leftover partial output; use a fresh controlled staging file")
    with temp.open("x",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=OUT_FIELDS);w.writeheader();w.writerows(chosen)
    temp.replace(output)
    print(json.dumps({"preview_codes":len(seen),"eligible_new":len(candidates),"selected":len(chosen),"controlled_cap":cap,"mode":"identity-only; no database write"}))
    return chosen

if __name__=="__main__":
    prepare(*sys.argv[1:])
