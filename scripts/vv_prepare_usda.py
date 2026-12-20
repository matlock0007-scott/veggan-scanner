#!/usr/bin/env python3
"""Extract the reviewed importer and build an immutable USDA release candidate list."""
import csv, json, pathlib, re, subprocess, sys, tempfile, importlib.util
P=pathlib.Path
FIELDS=['code','name','brand','category','ingredients','country','url','image','source_date']
def recover():
    root=P('vv-bulk-setup');root.mkdir(exist_ok=True)
    src=P('.github/workflows/verified-vegan-bulk.yml').read_text()
    expected={'screen.cjs','import.cjs','import.py','test_import.py','check_publish.py','DATA-LICENSES.txt'}
    found=set()
    for m in re.finditer(r"^          cat > vv-bulk-setup/([^\s]+) <<'(VV_FILE_\d+_END)'\n(.*?)^          \2\s*$",src,re.M|re.S):
        name,_,body=m.groups()
        if name in found or name not in expected:raise RuntimeError('Unexpected importer layout')
        found.add(name)
        (root/name).write_text(''.join(x[10:] if x.startswith('          ') else x for x in body.splitlines(keepends=True)))
    if found!=expected:raise RuntimeError('Missing importer files')
    subprocess.run([sys.executable,'scripts/vv_build_shared_screen.py','index.html',str(root/'screen.cjs')],check=True)
    subprocess.run([sys.executable,str(root/'test_import.py')],check=True)
    return root
def stream_normalized(rows,node,destination):
    """Stream raw USDA records to the reviewed normalizer without duplicating the full raw export on disk."""
    with P(destination).open('wb') as out:
        process=subprocess.Popen(['node',str(node)],stdin=subprocess.PIPE,stdout=out)
        try:
            with process.stdin as inp:
                for row in rows:
                    inp.write((json.dumps(row,ensure_ascii=False)+'\n').encode('utf-8'))
            result=process.wait()
        except BaseException:
            process.kill()
            process.wait()
            raise
        if result:
            raise subprocess.CalledProcessError(result,process.args)
def build(archive,output):
    root=recover();spec=importlib.util.spec_from_file_location('vv_import',root/'import.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
    node=root/'screen-usda.cjs'
    node.write_text("const {normalize}=require('./import.cjs');const rl=require('node:readline');(async()=>{for await(const line of rl.createInterface({input:process.stdin})){const p=normalize(JSON.parse(line));if(p)console.log(JSON.stringify(p));}})().catch(e=>{console.error(e);process.exitCode=1;});")
    with tempfile.TemporaryDirectory() as td:
        b=P(td)/'normalized.jsonl'
        stream_normalized(mod.usda_rows(archive),node,b)
        # Resolve market duplicates conservatively before applying any batch cap.
        chosen={}; conflicts=set()
        with b.open(encoding='utf-8') as inp:
            for line in inp:
                r=json.loads(line);key=r['code'];old=chosen.get(key)
                if key in conflicts:continue
                if old and any(r[k]!=old[k] for k in ('name','brand','ingredients','category')):
                    chosen.pop(key);conflicts.add(key);continue
                if not old or (r['country']!='en:united-states',r['country'])<(old['country']!='en:united-states',old['country']):chosen[key]=r
        out=P(output);out.parent.mkdir(parents=True,exist_ok=True)
        if not chosen:raise RuntimeError('No screened USDA source records')
        with out.open('w',newline='',encoding='utf-8') as f:
            w=csv.DictWriter(f,fieldnames=FIELDS,extrasaction='ignore');w.writeheader();w.writerows(chosen[k] for k in sorted(chosen))
        print(f'Screened {len(chosen)} USDA identities, held {len(conflicts)} conflicting formulations')
def valid_key(code):
    return bool(re.fullmatch(r'[0-9]{14}',code) and code.strip('0') and
                (sum(int(n)*(3 if i%2==0 else 1) for i,n in enumerate(code[:-1][::-1]))+int(code[-1]))%10==0)
def valid_identity(name,brand):
    name=name.strip();brand=brand.strip()
    return (1<=len(name)<=300 and 1<=len(brand)<=200 and not re.search(r'[\x00-\x1f\x7f-\x9f]',name+brand)
            and name.casefold() not in {'mix','product','food','item','unknown','unnamed','not available','n/a'}
            and brand.casefold() not in {'unknown','unbranded','not available','n/a'})
def valid_row(r):
    if None in r or any(v is None for v in r.values()):return False
    return bool(valid_key(r['code']) and valid_identity(r['name'],r['brand']) and 1<=len(r['ingredients'].strip())<=3500 and
                re.fullmatch(r'en:[a-z][a-z-]+',r['country']) and
                r['country'] not in {'en:world','en:unknown','en:international','en:other','en:unspecified'} and
                re.fullmatch(r'https://fdc.nal.usda.gov/food-details/[0-9]+/nutrients',r['url']) and not r['image'])
def validate(source):
    seen=set()
    with open(source,newline='',encoding='utf-8') as f:
        rd=csv.DictReader(f,strict=True)
        if rd.fieldnames!=FIELDS:raise RuntimeError('Invalid USDA candidate headers')
        for r in rd:
            if not valid_row(r) or r['code'] in seen:raise RuntimeError('Invalid or duplicate USDA cached candidate')
            seen.add(r['code'])
    if not seen:raise RuntimeError('Empty USDA source candidate cache')
    print(f'Validated {len(seen)} complete USDA candidate records')
def select(source,existing,output,limit=20000):
    old={r['code'].zfill(14) for r in csv.DictReader(open(existing,newline='',encoding='utf-8'))}
    count=0;seen=set()
    with open(source,newline='',encoding='utf-8') as a,open(output,'w',newline='',encoding='utf-8') as b:
        rd=csv.DictReader(a);assert rd.fieldnames==FIELDS;wr=csv.DictWriter(b,fieldnames=FIELDS);wr.writeheader()
        for r in rd:
            if count>=limit:break
            c=r['code']
            if c in old or c in seen:continue
            if not valid_row(r):raise RuntimeError('Invalid cached USDA candidate')
            wr.writerow(r);seen.add(c);count+=1
    print(f'Selected {count} genuinely new USDA barcodes')
if __name__=='__main__':
    if sys.argv[1]=='build':build(*sys.argv[2:])
    elif sys.argv[1]=='validate':validate(*sys.argv[2:])
    elif sys.argv[1]=='select':select(*sys.argv[2:])
    else:raise SystemExit('Unknown mode')
