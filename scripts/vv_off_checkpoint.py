#!/usr/bin/env python3
"""Reuse only complete screened candidates from an unchanged source revision."""
import csv, hashlib, pathlib, re, sys
FILES=('english-screened-candidates.csv','identity-only-candidates.csv')
BATCH=100_000
HEADERS=(('code','name','brand','category','ingredients','country','url','image','source_date'),('code','name','brand','product_type','label_language','source_url','source_date','country'))
def revision(path):
    text=pathlib.Path(path).read_text(errors='replace')
    response=re.split(r'(?m)^HTTP/\S+ ',text)[-1]
    if not re.match(r'200\b',response):return ''
    h=dict((k.lower().strip(),v.strip()) for k,v in (line.split(':',1) for line in response.splitlines() if ':' in line))
    tag=h.get('etag','');length=h.get('content-length','');modified=h.get('last-modified','')
    if tag and not tag.startswith('W/') and tag.startswith('"') and tag.endswith('"'):key=('etag',tag,length)
    elif modified and length.isdigit():key=('last-modified',modified,length)
    else:return ''
    return hashlib.sha256(repr(key).encode()).hexdigest()[:32]
def archive_proof(before, downloaded, after):
    """Prove the actual GET response had the same immutable revision as both HEAD requests."""
    try:
        a=revision(before)
        return a if a and a==revision(downloaded)==revision(after) else ''
    except (OSError,ValueError):
        return ''
def valid_key(code):
    return bool(re.fullmatch(r'[0-9]{14}',code) and code.strip('0') and
                (sum(int(n)*(3 if i%2==0 else 1) for i,n in enumerate(code[:-1][::-1]))+int(code[-1]))%10==0)
def source_key(url):
    m=re.fullmatch(r'https://world\.openfoodfacts\.org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})',url)
    return m.group(1).zfill(14) if m and valid_key(m.group(1).zfill(14)) else ''
def valid_identity(name,brand):
    name=name.strip();brand=brand.strip()
    return (1<=len(name)<=300 and 1<=len(brand)<=200
            and not re.search(r'[\x00-\x1f\x7f-\x9f]',name+brand)
            and name.casefold() not in {'mix','product','food','item','unknown','unnamed','not available','n/a'}
            and brand.casefold() not in {'unknown','unbranded','not available','n/a'})
def candidate_codes(folder):
    """Validate both complete candidate files before reusing or publishing a cache."""
    root=pathlib.Path(folder)
    for filename,fields in zip(FILES,HEADERS):
        with (root/filename).open(newline='',encoding='utf-8') as f:
            rd=csv.DictReader(f,strict=True)
            if tuple(rd.fieldnames or ())!=fields:raise ValueError('Unexpected checkpoint columns')
            for r in rd:
                if None in r or any(v is None for v in r.values()):raise ValueError('Malformed checkpoint row')
                c=r['code']
                if not valid_key(c) or not valid_identity(r['name'],r['brand']):raise ValueError('Invalid checkpoint identity')
                if filename==FILES[0]:
                    if (source_key(r['url'])!=c or not 1<=len(r['ingredients'].strip())<=3500 or r['image']):raise ValueError('Invalid or uncredited screened checkpoint candidate')
                elif source_key(r['source_url'])!=c or r['product_type']!='food':
                    raise ValueError('Invalid identity-only checkpoint candidate')
                yield c
def remaining(existing,folder):
    try:
        with open(existing,newline='',encoding='utf-8') as f:old={r['code'].zfill(14) for r in csv.DictReader(f)}
        fresh=set()
        for code in candidate_codes(folder):
            if code not in old and len(fresh)<BATCH:fresh.add(code)
        return len(fresh)>=BATCH
    except (OSError,ValueError,TypeError,KeyError,csv.Error):
        return False
def cacheable(before,after,folder,proof):
    try:
        a=revision(before);root=pathlib.Path(folder)
        if not a or a!=revision(after) or pathlib.Path(proof).read_text().strip()!='revision='+a or not all((root/n).is_file() for n in FILES) or sum((root/n).stat().st_size for n in FILES)>200*1024*1024:return False
        for _ in candidate_codes(folder):pass
        return True
    except (OSError,ValueError,TypeError,KeyError,csv.Error):
        return False
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='revision':print('revision='+revision(sys.argv[2]))
    elif mode=='archive-proof':print('revision='+archive_proof(*sys.argv[2:]))
    elif mode=='remaining':print('reuse='+('yes' if remaining(*sys.argv[2:]) else 'no'))
    elif mode=='cacheable':print('cacheable='+('yes' if cacheable(*sys.argv[2:]) else 'no'))
    else:raise SystemExit('Unknown checkpoint mode')
