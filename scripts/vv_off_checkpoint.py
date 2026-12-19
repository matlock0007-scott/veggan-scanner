#!/usr/bin/env python3
"""Reuse only complete screened candidates from an unchanged source revision."""
import csv, hashlib, pathlib, re, sys
FILES=('english-screened-candidates.csv','identity-only-candidates.csv')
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
def remaining(existing,folder):
    root=pathlib.Path(folder)
    if not all((root/n).is_file() for n in FILES):return False
    with open(existing,newline='',encoding='utf-8') as f:old={r['code'].zfill(14) for r in csv.DictReader(f)}
    fresh=set()
    for n in FILES:
        with (root/n).open(newline='',encoding='utf-8') as f:
            rd=csv.DictReader(f)
            if not rd.fieldnames or 'code' not in rd.fieldnames:return False
            for r in rd:
                c=r['code']
                if not re.fullmatch(r'[0-9]{14}',c):return False
                if c not in old:fresh.add(c)
                if len(fresh)>=20000:return True
    return False
def cacheable(before,after,folder):
    a=revision(before);root=pathlib.Path(folder)
    return bool(a and a==revision(after) and all((root/n).is_file() for n in FILES) and sum((root/n).stat().st_size for n in FILES)<=200*1024*1024)
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='revision':print('revision='+revision(sys.argv[2]))
    elif mode=='remaining':print('reuse='+('yes' if remaining(*sys.argv[2:]) else 'no'))
    elif mode=='cacheable':print('cacheable='+('yes' if cacheable(*sys.argv[2:]) else 'no'))
    else:raise SystemExit('Unknown checkpoint mode')
