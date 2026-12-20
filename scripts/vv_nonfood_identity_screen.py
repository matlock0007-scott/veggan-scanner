import csv, gzip, json, os, re, sys, subprocess
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit
csv.field_size_limit(16*1024*1024)
OUT=Path(sys.argv[1]) if '--test' not in sys.argv else Path('.')
EXIST=set(Path(sys.argv[2]).read_text().splitlines()) if '--test' not in sys.argv else set()
SOURCES={'beauty':'openbeautyfacts','product':'openproductsfacts','petfood':'openpetfoodfacts'}
def gtin(raw):
    if not isinstance(raw,str): return ''
    raw=raw.strip()
    if len(raw) not in (8,12,13,14) or not re.fullmatch(r'[0-9]+',raw) or not int(raw): return ''
    if (sum(int(v)*(3 if i%2==0 else 1) for i,v in enumerate(reversed(raw[:-1])))+int(raw[-1]))%10: return ''
    return raw.zfill(14)
def txt(v,lim):
    return v.replace('\x00','').strip()[:lim] if isinstance(v,str) else ''
def candidate(p,kind,domain):
    raw=p.get('code')
    if not isinstance(raw,str): return None
    raw=raw.strip()
    code=gtin(raw)
    name=p.get('product_name_en') or p.get('product_name')
    brand=p.get('brands')
    if not isinstance(name,str) or not isinstance(brand,str): return None
    name=name.strip(); brand=brand.strip()
    absent={'unknown','unbranded','none','n/a','not available','unnamed','product','item','not specified'}
    if not code or not 1<=len(name)<=300 or not 1<=len(brand)<=200: return None
    if re.search(r'[\x00-\x1f\x7f-\x9f]',name+brand) or name.casefold() in absent or brand.casefold() in absent: return None
    if str(p.get('obsolete') or '').strip().lower() in {'1','true','yes'}: return None
    if p.get('product_type') and p['product_type']!=kind: return None
    language='en' if p.get('product_name_en') else txt(p.get('lang') or p.get('lc'),20).lower()
    if not re.fullmatch(r'[a-z]{2,3}',language): language=''
    return dict(code=code,product_type=kind,name=name,brand=brand,label_language=language,source_url='https://world.'+domain+'.org/product/'+raw,source_date=txt(p.get('last_modified_datetime'),100),country='')

assert gtin('3560070791460')=='03560070791460'
assert not gtin('3560070791461')
assert not gtin('00000000')
assert not gtin(3560070791460)
assert candidate({'code':'3560070791460','product_name':'Milk lotion','brands':'Fixture'},'beauty','openbeautyfacts')['product_type']=='beauty'
assert candidate({'code':'3560070791460','product_name':'x','brands':'Fixture','product_type':'food'},'beauty','openbeautyfacts') is None
fixture={'code':'3560070791460','product_name':'Milk lotion','brands':'Fixture','product_type':'beauty'}
for bad in ({'brands':''},{'brands':'Unknown'},{'product_name':'x'*301},{'brands':'x'*201},{'product_name':'Bad\x00name'},{'obsolete':'1'},{'code':'000000000000'}):
    assert candidate({**fixture,**bad},'beauty','openbeautyfacts') is None,bad
fields=['code','name','brand','product_type','label_language','source_url','source_date','country']
def options(domain):
    return [
      ('jsonl','https://static.'+domain+'.org/data/'+domain+'-products.jsonl.gz'),
      ('csv','https://static.'+domain+'.org/data/en.'+domain+'.org.products.csv.gz'),
      ('csv','https://world.'+domain+'.org/data/en.'+domain+'.org.products.csv'),
      ('csv','https://fr.'+domain+'.org/data/fr.'+domain+'.org.products.csv'),
    ]
def records(path,fmt):
    with path.open('rb') as b: compressed=b.read(2)==b'\x1f\x8b'
    opener=gzip.open if compressed else open
    with opener(path,'rt',encoding='utf-8-sig',newline='') as f:
        if fmt=='jsonl':
            for line in f:
                obj=json.loads(line)
                if not isinstance(obj,dict) or 'code' not in obj: raise ValueError('unexpected JSONL schema')
                yield obj
        else:
            header=f.readline()
            if '\t' not in header and ',' not in header: raise ValueError('unexpected export header')
            delim='\t' if '\t' in header else ','
            f.seek(0)
            reader=csv.DictReader(f,delimiter=delim)
            if not reader.fieldnames or not {'code','product_name'}.issubset(reader.fieldnames): raise ValueError('unexpected CSV schema')
            yield from reader
if '--test' in sys.argv: print('PASS screening fixtures'); sys.exit(0)
summary={}; conflicts=set(); all_rows={}
for kind,domain in SOURCES.items():
    stats=Counter(); errors=[]; selected=None
    for fmt,url in options(domain):
        path=OUT/(kind+'.download')
        try:
            subprocess.run(['curl','--fail','--silent','--show-error','--location','--proto','=https','--proto-redir','=https','--connect-timeout','20','--max-time','240','--max-filesize','1000000000','--user-agent','VerifiedVeganCatalogPreview/1.0 (bulk open data preview)','-o',str(path),url],check=True)
            trial={}; bad=set(); counts=Counter()
            for p in records(path,fmt):
                counts['source_rows']+=1
                row=candidate(p,kind,domain)
                if not row:
                    counts['invalid_or_missing_identity']+=1
                    key=gtin(p.get('code'))
                    if key: bad.add(key); trial.pop(key,None)
                    continue
                code=row['code']
                if code in EXIST: counts['already_in_known_catalog']+=1; continue
                if code in bad: continue
                if code in trial:
                    if (trial[code]['name'].casefold(),trial[code]['brand'].casefold(),trial[code]['label_language'])!=(row['name'].casefold(),row['brand'].casefold(),row['label_language']):
                        bad.add(code); del trial[code]; counts['conflicting_identity']+=1
                    continue
                trial[code]=row
            if counts['source_rows']==0: raise ValueError('empty export')
            stats=counts; selected=url
            for code in bad:
                conflicts.add(code); all_rows.pop(code,None)
            for code,row in trial.items():
                if code in conflicts: continue
                if code in all_rows:
                    conflicts.add(code); del all_rows[code]
                else: all_rows[code]=row
            break
        except (OSError,ValueError,subprocess.SubprocessError,csv.Error) as e:
            errors.append({'url':url,'error':str(e)[:250]})
        finally:
            path.unlink(missing_ok=True)
    summary[kind]={'download':selected,'counts':dict(stats),'attempt_errors':errors}
if not all(v['download'] for v in summary.values()):
    raise SystemExit('One or more authoritative sources failed; no publication file produced')
for kind in SOURCES:
    summary[kind]['new_unique_barcodes']=sum(r['product_type']==kind for r in all_rows.values())
with (OUT/'identities.csv').open('w',encoding='utf-8',newline='') as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(sorted(all_rows.values(),key=lambda r:r['code'])[:80000])
report=dict(sources=summary,new_unique_candidates=len(all_rows),bounded_candidates=min(len(all_rows),80000),identity_conflicts_held=len(conflicts),note='Identity only. No ingredient, material, vegan status or photo claims. ODbL 1.0 source URLs retained.')
(OUT/'summary.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
