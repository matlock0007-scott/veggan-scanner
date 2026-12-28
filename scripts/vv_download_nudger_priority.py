"""Bounded publisher downloads; source-separated review artifacts only, no DB credentials."""
import argparse, collections, csv, gzip, hashlib, io, json, os, pathlib, re, sys, urllib.parse, urllib.request, zipfile

P=argparse.ArgumentParser()
P.add_argument("source", choices=["nudger","dsld","datakick","rappelconso","taiwan","korea"])
P.add_argument("--nudger-shard-start",type=int,default=0)
args=P.parse_args()
source=args.source
out=pathlib.Path("stage"); out.mkdir(exist_ok=True)
work=pathlib.Path("download"); work.mkdir(exist_ok=True)
MAX_STAGE=50000
MAX_STAGE_BYTES=96*1024*1024
report={"source":source,"mode":"download_and_review_only","database_writes":0,"records":0,"valid_barcodes":0,"distinct_valid_barcodes":0,"staged_records":0,"files":[],"fields":[],"notes":[]}
seen=set()
stage=out/"candidates.jsonl"
fp=stage.open("w",encoding="utf-8")
staged_bytes=0
counts=collections.Counter()
field_counter=collections.Counter()

urls={
"dsld":"https://api.ods.od.nih.gov/dsld/s3/data/DSLD-full-database-JSON.zip",
"datakick":"https://gtinsearch.org/items.csv",
"rappelconso":"https://www.data.gouv.fr/api/1/datasets/r/4975c78c-55fb-43eb-a5d7-71c1d41e9ea5",
"taiwan":"https://data.fda.gov.tw/data/opendata/export/188/csv",
"korea":"https://openapi.foodsafetykorea.go.kr/api/sample/C005/json/1/5"}
license_info={
"nudger":"ODbL 1.0; Nudger/Open4Good; check upstream provenance; review only",
"dsld":"CC0 1.0; NIH Office of Dietary Supplements, DSLD",
"datakick":"CC0 1.0 data; Datakick; images excluded",
"rappelconso":"Open Licence 2.0; DGCCRF; recall identities ONLY",
"taiwan":"Taiwan Open Government Data License 1.0; traceability identifier NOT retail GTIN",
"korea":"Public documented sample only; full API requires key and terms review"}
report["declared_license_or_access"]=license_info[source]

def download(url, name, limit):
    p=work/name
    req=urllib.request.Request(url,headers={"User-Agent":"VerifiedVegan-open-data-review/1.0","Accept-Encoding":"identity"})
    h=hashlib.sha256()
    size=0
    with urllib.request.urlopen(req,timeout=90) as r, p.open("wb") as f:
        length=r.headers.get("Content-Length")
        if length and int(length)>limit: raise ValueError("declared file exceeds cap")
        while True:
            buf=r.read(1024*1024)
            if not buf: break
            size+=len(buf)
            if size>limit: raise ValueError("download exceeds cap")
            h.update(buf); f.write(buf)
        report["files"].append({"url":url,"name":name,"bytes":size,"sha256":h.hexdigest(),"last_modified":r.headers.get("Last-Modified"),"etag":r.headers.get("ETag")})
    if not size: raise ValueError("empty download")
    print("DOWNLOADED",source,name,size,flush=True)
    return p

def gtin(value):
    if not isinstance(value,str): return None
    s=re.sub(r"[\s-]","",value.strip())
    if not re.fullmatch(r"(?:[0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})",s): return None
    if not int(s) or (sum(int(c)*(3 if i%2==0 else 1) for i,c in enumerate(reversed(s[:-1])))+int(s[-1]))%10: return None
    if len(s)==14:
        if not s.startswith("0"): return None
        s=s[1:]
    if len(s)==13 and s.startswith(("978","979","02","04","20","21","22","23","24","25","26","27","28","29")): return None
    if len(s)==12 and s[0] in "24": return None
    return s.zfill(14)

def simple(v,cap=350):
    return str(v).strip()[:cap] if isinstance(v,(str,int)) else ""

def save(obj):
    global staged_bytes
    if report["staged_records"]>=MAX_STAGE:
        counts["stage_record_cap_held"]+=1; return
    line=json.dumps(obj,ensure_ascii=False,separators=(",",":"),default=str)+"\n"
    n=len(line.encode())
    if n+staged_bytes>MAX_STAGE_BYTES:
        counts["stage_byte_cap_held"]+=1; return
    fp.write(line); staged_bytes+=n; report["staged_records"]+=1

def norm(x):
    return re.sub(r"[\W_]+","",str(x).lower(),flags=re.UNICODE)

def pick(row,*keys):
    clean={norm(k):v for k,v in row.items()}
    for k in keys:
        v=clean.get(norm(k))
        if v is not None and str(v).strip():return v
    return ""

# Deliberately conservative title indicators; still candidates, never evidence of vegan status.
include={
"supplement":r"\b(?:dietary supplement|compl[eé]ment alimentaire|food supplement|multivitamin(?:e|s)?|vitamin [a-z0-9]+|vitamine [a-z0-9]+|probiotic(?:s|que)?|protein powder|poudre de prot[eé]ines|magnesium capsules|magn[eé]sium g[eé]lules)\b",
"beauty":r"\b(?:shampoo(?:ing)?|mascara|lipstick|rouge [aà] l[eè]vres|d[eé]odorant|deodorant|toothpaste|dentifrice|body lotion|lotion corporelle|cr[eè]me solaire|sunscreen|hand soap|savon liquide|savon solide|gel douche|shower gel|eau de parfum|eau de toilette)\b",
"pet":r"\b(?:dog food|cat food|pet food|bird food|fish food|croquettes pour|p[aâ]t[eé]e pour|alimento para perros|alimento para gatos)\b",
"household":r"\b(?:laundry detergent|lessive liquide|lessive poudre|lessive sp[eé]ciale|liquide vaisselle|dishwashing liquid|fabric softener|assouplissant linge|nettoyant m[eé]nager|d[eé]tergent liquide)\b",
"food":r"\b(?:chocolat(?:e)? noir|chocolat(?:e)? au lait|dark chocolate|milk chocolate|chocolate bar|tablette de chocolat|biscuits? [aà] |pasta sauce|sauce tomate|jus de fruits|jus d['’]orange|orange juice|apple juice|iced tea|th[eé] glac[eé]|flocons d['’]avoine|oat flakes|oat milk|lait d['’]avoine|tofu ferme|firm tofu|peanut butter|beurre de cacahu[eè]te|huile d['’]olive|olive oil|riz basmati|basmati rice|canned beans|haricots en conserve|soupe de l[eé]gumes)\b"}
excluded=re.compile(r"\b(?:porte[- ]savon|soap holder|soap dispenser|distributeur de savon|support|organisateur|machine|filtre|filter|tapis|moulin|grinder|coffee maker|table|coque|phone|figurine|jouet|toy|doll|accessoire|accessor(?:y|ies)|sticker|autocollant|toner|cartouche|pi[eè]ce d[eé]tach[eé]e|pi[eè]ces d[eé]tach[eé]es|costume|air conditioner|conditionneur d.air|hose)\b",re.I)
# Reject physical accessories, appliances, generic seller identities, and keyword-only false matches.
extra_excluded=re.compile(r"\b(?:[ée]tag[eè]res?|organiseurs?|organizers?|rangement|distributeurs?|dispensers?|porte[- ]|holder|flacon vide|empty bottle|pulv[eé]risateur|sprayer|mixeur|blender|extracteur|juice[r]? machine|verre [aà]|glassware|cafetière|coffee machine|mug|tasse|bo[îi]te de rangement|rasoir|razor|epilat(?:eur|or)|brosses?|brush(?:es)?|pinceaux?|appareils?|device|battery|batterie|rechargeable|filet|netting|housse|coque|d[eé]guisement|disfraz|costume|figurine|rideau|curtain|tuyau|hose|pompe|pump|[ée]lectrique|electric|cartouche|filter|filtre|set d'accessoires|moul[eé]|moule|funnel|entonnoir|couvercles?|lids?|jar empty|empty jar|gamelles?|bowls?|sachets? filtrants?|sac anti[- ]odeur|sacs? d[eé]odorants?|charcoal bags?|sacs? de rangement|crochets?|wall mounts?|support mural)\b",re.I)
bad_brand=re.compile(r"^(?:MANOMANO(?: FR)?|Cdiscount|Joom(?:FR)?|Rakuten|Generic|Unbranded|Unknown|Sans marque|No brand|SUBLIME MARKET CONNECT|BEAUTEPROMO|PRO DISTRI)$",re.I)
# Expanded exact product phrases; still a review signal, never an ingredient/vegan finding.
include["food"] += r"|\b(?:flour|farine|rolled oats|rice cakes?|galettes? de riz|rice noodles?|nouilles? de riz|p[aâ]tes alimentaires|spaghetti|penne|fusilli|couscous|muesli|granola|breakfast cereal|c[eé]r[eé]ales? petit d[eé]jeuner|chickpeas?|pois chiches|lentilles?|lentils?|hummus|houmous|tomato sauce|passata|ketchup|mustard|moutarde|mayonnaise|apple cider vinegar|vinaigre de cidre|balsamic vinegar|vinaigre balsamique|soy sauce|sauce soja|vegan burger|steak v[eé]g[eé]tal|plant[- ]based milk|soy milk|soya milk|lait de soja|almond milk|lait d['’]amande|coconut milk|lait de coco|fruit jam|confiture de|maple syrup|sirop d['’][eé]rable|ice cream|cr[eè]me glac[eé]e|sorbet|potato chips|chips de pomme|tortilla chips|sparkling water|eau gazeuse|energy drink|boisson [eé]nergisante|coffee beans|caf[eé] en grains|ground coffee|caf[eé] moulu|green tea|th[eé] vert|black tea|th[eé] noir|herbal tea|tisane|protein bar|barre prot[eé]in[eé]e)\b"
include["beauty"] += r"|\b(?:body wash|savon pour les mains|hand cream|cr[eè]me mains|face cream|cr[eè]me visage|face wash|facial cleanser|nettoyant visage|lip balm|baume [aà] l[eè]vres|body butter|beurre corporel|aftershave|apr[eè]s[- ]rasage|shaving cream|cr[eè]me [aà] raser|antiperspirant|anti[- ]transpirant|hair conditioner|apr[eè]s[- ]shampoing|mouthwash|bain de bouche|nail polish|vernis [aà] ongles)\b"
include["household"] += r"|\b(?:dishwasher tablets|tablettes lave[- ]vaisselle|laundry pods|capsules lessive|nettoyant multi[- ]surfaces|all[- ]purpose cleaner|toilet cleaner|nettoyant wc|glass cleaner|nettoyant vitres|floor cleaner|nettoyant sols)\b"
include["pet"] += r"|\b(?:dog treats?|cat treats?|friandises? pour chiens?|friandises? pour chats?|croquettes? chien|croquettes? chat|p[aâ]t[eé]e chien|p[aâ]t[eé]e chat)\b"
def classify(name):
    if excluded.search(name) or extra_excluded.search(name):return None
    matches=[k for k,p in include.items() if re.search(p,name,re.I)]
    return matches[0] if len(matches)==1 else None

def handle(row):
    if not isinstance(row,dict):return
    report["records"]+=1
    if report["records"]<=100:field_counter.update(str(k) for k in row)
    if source=="dsld":
        code=gtin(pick(row,"upcSku","upc","gtin","barcode"))
        if not code:return
        label_id=pick(row,"id","dsldId")
        name=simple(pick(row,"fullName","productName","name"))
        brand=simple(pick(row,"brandName","brand"))
        if not (label_id and name and brand):return
        report["valid_barcodes"]+=1; seen.add(code)
        # Preserve explicitly named ingredient fields only. No marketing statements, images or contacts.
        ingredient_fields={str(k):v for k,v in row.items() if norm(k) in {"ingredientrows","ingredients","otheringredients","otheringredient","otheringredientrows","ingredientstatements"} and v}
        if ingredient_fields:counts["label_records_with_ingredient_fields"]+=1
        save({"gtin14":code,"label_id":label_id,"name":name,"brand":brand,"status":pick(row,"labelStatus","status","productStatus"),"dates":{k:v for k,v in row.items() if norm(k) in {"entrydate","updateddate","shelfdate","offmarketdate","dateentered","lastupdated","marketstatus"} },"ingredient_fields":ingredient_fields,"source":"https://api.ods.od.nih.gov/dsld/v9/label/"+str(label_id),"license":"CC0-1.0","review":"formulation_history_and_complete_label_required"})
        return
    if source=="taiwan":
        # An integration code is not synonymous with retail GTIN.
        raw=pick(row,"商品條碼","國際商品條碼","產品條碼","GTIN","EAN","UPC","barcode")
        if not raw:
            counts["rows_without_explicit_retail_barcode"]+=1;return
        code=gtin(raw)
        if not code:return
        report["valid_barcodes"]+=1;seen.add(code)
        counts["explicit_retail_barcode_review_only"]+=1
        return
    if source=="korea":
        code=gtin(pick(row,"BAR_CD","BARCODE","유통바코드"))
        if code:report["valid_barcodes"]+=1;seen.add(code)
        return
    if source=="rappelconso":
        raw=pick(row,"gtin","code barre","code-barres","code_barre","numero_code_barre","gtin_code")
        name=simple(pick(row,"modeles_ou_references","modèles ou références","nom du produit","libelle","intitule","titre","Title"))
        brand=simple(pick(row,"marque_produit","marque","nom de la marque du produit","brand"))
        category=simple(pick(row,"categorie_produit","categorie_de_produit","catégorie de produit","categorie","category"))
        subcategory=simple(pick(row,"sous_categorie_produit","sous_categorie_de_produit","sous-catégorie de produit"))
        codes={gtin(raw)} # dedicated GTIN field only; never interpret lot numbers as UPCs
        for code in sorted(c for c in codes if c):
            report["valid_barcodes"]+=1;seen.add(code)
            if not (name and brand and category):counts["missing_identity_fields"]+=1;continue
            save({"gtin14":code,"name":name,"brand":brand,"category":category,"subcategory":subcategory,"recall_reference":simple(pick(row,"numero_fiche","reference_fiche","référence fiche","id")),"publication_date":simple(pick(row,"date_publication","date_de_publication","date publication")),"license":"Open Licence 2.0","source":urls[source],"review":"historical_recall_identity_only_never_current_formulation"})
        return
    raw=pick(row,"gtin","gtin14","code","barcode","upc","ean")
    code=gtin(raw)
    if not code:return
    report["valid_barcodes"]+=1;seen.add(code)
    name=simple(pick(row,"name","product_name","title"))
    brand=simple(pick(row,"brand","brand_name"))
    if not(name and brand):counts["missing_name_or_brand"]+=1;return
    category=classify(name)
    if not category:
        counts["not_strict_category_candidate"]+=1
        if source!="datakick":return
        category="unclassified_review_required"
    else:counts["strict_category_candidates"]+=1
    if source=="nudger" and (bad_brand.fullmatch(brand) or len(name)<8 or len(name)>300 or name.casefold()==brand.casefold()):
        counts["held_generic_or_seller_brand"]+=1;return
    if source=="nudger" and not simple(pick(row,"sources")):
        counts["held_missing_upstream_source"]+=1;return
    counts[category]+=1
    save({"gtin14":code,"name":name,"brand":brand,"category_hint":category,"upstream_source_labels":simple(pick(row,"sources")),"last_updated":simple(pick(row,"last_updated")),"vertical":simple(pick(row,"vertical")),"license":"ODbL-1.0" if source=="nudger" else "CC0-1.0","source":"https://nudger.fr/opendata/gtin" if source=="nudger" else urls[source],"review":"identity_only_category_and_provenance_review_required"})

def csv_reader(stream):
    t=io.TextIOWrapper(stream,encoding="utf-8-sig",errors="strict",newline="")
    sample=t.read(32768);t.seek(0)
    if sample.lstrip().startswith(("<","{")):raise ValueError("expected CSV, received HTML/JSON")
    try: dialect=csv.Sniffer().sniff(sample,delimiters=",;\t")
    except csv.Error: dialect="excel"
    csv.field_size_limit(4*1024*1024)
    if source=="datakick":
        # Published snapshot is a positional, headerless export, with GTIN in column 3.
        rd0=csv.reader(t,dialect=dialect)
        report["fields"]=["export_id","export_flag","gtin14","brand","name","size","unused_fields_not_copied"]
        for row in rd0:
            if len(row)<6:counts["malformed_rows"]+=1;continue
            if norm(row[2]) in ("gtin","gtin14","upc","barcode"):continue
            # Do not read, retain or publish additional fields (including images).
            handle({"gtin14":row[2],"brand":row[3],"name":row[4],"size":row[5]})
        return
    rd=csv.DictReader(t,dialect=dialect)
    report["fields"]=rd.fieldnames or []
    if len(report["fields"])<2:raise ValueError("CSV headers not recognized")
    for row in rd:handle(row)

def parse_dsld(p):
    import ijson
    with zipfile.ZipFile(p) as z:
        members=[m for m in z.infolist() if not m.is_dir() and m.filename.lower().endswith(".json")]
        if not members or sum(m.file_size for m in members)>10*1024**3:raise ValueError("no JSON or uncompressed archive above safety cap")
        report["json_members"]=len(members)
        for m in members:
            with z.open(m) as f:
                # Inspect root only, reopening for streaming parse.
                prefix=None
                for key,event,val in ijson.parse(f):
                    if event=="start_array" and key in ("","labels","data","products","results"):
                        prefix=(key+"." if key else "")+"item";break
                    if event=="map_key" and key=="" and val in ("id","fullName","upcSku"):
                        break
                    if event=="map_key" and key=="" and val not in ("labels","data","products","results") and m.file_size<4*1024**2:
                        break
            if prefix:
                with z.open(m) as f:
                    for row in ijson.items(f,prefix,use_float=True):handle(row)
            elif m.file_size<4*1024**2:
                with z.open(m) as f:
                    row=json.load(f)
                    if isinstance(row,list):
                        for rr in row:handle(rr)
                    elif isinstance(row,dict):
                        if "upcSku" in row or ("id"in row and "fullName"in row):handle(row)
                        else:
                            for key in ("labels","data","products","results"):
                                if isinstance(row.get(key),list):
                                    for rr in row[key]:handle(rr)
            else:raise ValueError("unrecognized large JSON structure; no inference")

def parse_nudger():
    import pyarrow.parquet as pq
    metadata_url="https://datasets-server.huggingface.co/parquet?"+urllib.parse.urlencode({"dataset":"open4good/open-data"})
    mp=download(metadata_url,"parquet-metadata.json",4*1024**2)
    md=json.loads(mp.read_text())
    shards=[v for v in md.get("parquet_files",[]) if v.get("config")=="gtin" and v.get("split")=="train"]
    if not shards:raise ValueError("no publisher GTIN parquet shards available")
    report["available_shards"]=len(shards)
    if len(shards)!=22 or hashlib.sha256(mp.read_bytes()).hexdigest()!="1bb821513d46d7feb393aee00086f65a2f9ff76619c0a38afe5f6f319125d32a":
        raise ValueError("Publisher mirror revision changed; do not mix shard snapshots")
    report["snapshot_sha256"]=hashlib.sha256(mp.read_bytes()).hexdigest()
    report["shard_start"]=args.nudger_shard_start
    start=args.nudger_shard_start
    if start<0 or start>=len(shards):raise ValueError("invalid shard cursor")
    # Two max 600 MiB files at a time; no giant monolithic ZIP or production writes.
    for i in range(start,min(start+2,len(shards))):
        s=shards[i]
        u=s.get("url","")
        host=urllib.parse.urlsplit(u).hostname
        if host!="huggingface.co" or "/datasets/open4good/open-data/" not in u:raise ValueError("unexpected shard source")
        if int(s.get("size",0))>600*1024**2:
            raise ValueError("shard "+str(i)+" exceeds cap; report incomplete")
        p=download(u,"shard-"+str(i)+".parquet",600*1024**2)
        pf=pq.ParquetFile(p)
        cols=[c for c in ["gtin","name","brand","sources","last_updated","vertical"] if c in pf.schema.names]
        if not {"gtin","name","brand"}.issubset(cols):raise ValueError("unexpected parquet schema")
        for batch in pf.iter_batches(batch_size=8192,columns=cols):
            for row in batch.to_pylist():handle(row)
        p.unlink()
    report["next_shard_cursor"]=min(start+2,len(shards))
    report["completed_shards"]=list(range(start,min(start+2,len(shards))))
    report["notes"].append("Publisher mirror batch only; unreviewed source categories and rights; do not infer global yield.")

try:
    if source=="nudger":
        parse_nudger()
    elif source=="dsld":
        p=download(urls[source],"dsld.zip",1250*1024**2)
        parse_dsld(p)
    elif source=="korea":
        p=download(urls[source],"sample.json",1024**2)
        data=json.loads(p.read_text())
        d=data.get("C005",{})
        report["provider_result"]=d.get("RESULT")
        report["reported_total"]=d.get("total_count")
        for row in d.get("row",[]):handle(row)
        report["notes"].append("Full feed blocked pending registered key; sample is not bulk download.")
    else:
        limit={"datakick":30,"rappelconso":100,"taiwan":300}[source]*1024**2
        p=download(urls[source],source+".download",limit)
        with p.open("rb") as magic: is_gzip=(magic.read(2)==b"\x1f\x8b")
        if is_gzip:
            expanded=work/(source+".csv")
            size=0
            with gzip.open(p,"rb") as gz, expanded.open("wb") as f:
                while True:
                    b=gz.read(1024*1024)
                    if not b:break
                    size+=len(b)
                    if size>260*1024**2:raise ValueError("gzip decompression cap exceeded")
                    f.write(b)
            report["gzip_uncompressed_bytes"]=size
            with expanded.open("rb") as f:csv_reader(f)
        elif zipfile.is_zipfile(p):
            with zipfile.ZipFile(p) as z:
                files=[m for m in z.infolist() if not m.is_dir() and m.filename.lower().endswith(".csv")]
                if not files or sum(m.file_size for m in files)>1800*1024**2:raise ValueError("unexpected ZIP contents or decompression cap")
                for m in files:
                    with z.open(m) as f:csv_reader(f)
        else:
            with p.open("rb") as f:csv_reader(f)
    if not report["records"]:raise ValueError("no source records parsed")
    report["status"]="reviewed_sample_only" if source=="korea" else "downloaded_and_screened"
except Exception as e:
    report["status"]="failed_or_incomplete"
    report["error"]=str(e)[:400]
    raise
finally:
    fp.close()
    report["distinct_valid_barcodes"]=len(seen)
    report["counts"]=dict(counts)
    report["observed_fields"]=sorted(field_counter)
    report["staged_bytes"]=staged_bytes
    report["production_inserts"]=0
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2,default=str))
    print("VV_SOURCE_REPORT",json.dumps(report,ensure_ascii=False,default=str),flush=True)
