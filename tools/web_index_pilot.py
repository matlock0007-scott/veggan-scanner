"""Offline, bounded WDC JSON-lines pilot. No network or production writes."""
import argparse, gzip, json, sqlite3
from urllib.parse import urlsplit

def gtin(value):
    if not isinstance(value,str): return None
    s=value.strip()
    if len(s) not in (8,12,13,14) or not s.isascii() or not s.isdigit() or not int(s): return None
    if sum(int(c)*(1 if i%2==0 else 3) for i,c in enumerate(reversed(s)))%10: return None
    return s.zfill(14)

def extract(row, hosts):
    url=row.get("url")
    if not isinstance(url,str): return None
    try:
        u=urlsplit(url)
        if u.scheme!="https" or u.username or u.password or u.hostname not in hosts: return None
    except ValueError: return None
    keys={gtin(row.get(k)) for k in ("gtin","gtin8","gtin12","gtin13","gtin14") if row.get(k) is not None}
    if None in keys or len(keys)!=1: return None
    name=row.get("name")
    if not isinstance(name,str) or not name.strip(): return None
    brand=row.get("brand")
    return (keys.pop(),url,name.strip()[:300],brand.strip()[:150] if isinstance(brand,str) else "")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("input"); p.add_argument("database")
    p.add_argument("--permitted-host",action="append",required=True)
    p.add_argument("--limit",type=int,default=10000)
    a=p.parse_args()
    if not 1<=a.limit<=100000: p.error("limit must be 1..100000")
    hosts={h.lower() for h in a.permitted_host}
    db=sqlite3.connect(a.database)
    db.execute("CREATE TABLE IF NOT EXISTS evidence(gtin TEXT NOT NULL, source_url TEXT NOT NULL, name TEXT NOT NULL, brand TEXT NOT NULL, PRIMARY KEY(gtin,source_url))")
    opener=gzip.open if a.input.endswith(".gz") else open
    scanned=accepted=0
    with opener(a.input,"rt",encoding="utf-8") as f:
        for line in f:
            if scanned>=a.limit: break
            scanned+=1
            try: row=json.loads(line)
            except ValueError: continue
            if not isinstance(row,dict): continue
            item=extract(row,hosts)
            if item:
                accepted+=db.execute("INSERT OR IGNORE INTO evidence VALUES(?,?,?,?)",item).rowcount
    db.commit()
    print(json.dumps({"scanned":scanned,"new_evidence":accepted,"distinct_gtins":db.execute("SELECT COUNT(DISTINCT gtin) FROM evidence").fetchone()[0]}))
    db.close()

if __name__=="__main__": main()
