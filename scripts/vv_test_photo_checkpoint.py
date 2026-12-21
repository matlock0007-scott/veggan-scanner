#!/usr/bin/env python3
"""Local fixture tests, no source downloads or database writes."""
import csv
import json
import tempfile
from pathlib import Path
import vv_photo_checkpoint as c
from vv_off_checkpoint import revision

def write(path, fields, data):
    with path.open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(data)

def main():
    c.BATCH=2;c.RESERVE=3
    rules='a'*64
    with tempfile.TemporaryDirectory() as t:
        d=Path(t);(d/'output').mkdir()
        for label in ('before','after'):
            (d/label).write_text('HTTP/1.1 200 OK\nETag: "fixture"\nContent-Length: 123\n')
        rev=revision(d/'before'); (d/'proof').write_text('revision='+rev+'\n')
        def row(i, source='IDENTITY'):
            raw='04006381333'+str(i).zfill(2)
            cd=raw+str((-sum(int(n)*(3 if j%2==0 else 1) for j,n in enumerate(raw[::-1])))%10)
            folder='/'.join((cd[:3],cd[3:6],cd[6:9],cd[9:]))
            url='https://world.openfoodfacts.org/product/'+cd
            return dict(source=source,code=cd,country='' if source=='IDENTITY' else 'en:france',name='Food '+str(i),brand='Fixture',url=url,photo_url='https://images.openfoodfacts.org/images/products/'+folder+'/front_en.2.400.jpg',photo_source=url,photo_license=c.LICENSE)
        candidates=[row(i) for i in range(4)]
        def targets(records):
            write(d/'missing.csv',c.TARGET,[{k:r[k] for k in c.TARGET} for r in records])
        def fresh(records):
            write(d/'output/image-candidates.csv',c.FIELDS,records)
            (d/'output/summary.json').write_text(json.dumps({'source_rows':100000,'candidate_rows':{'IDENTITY':len(records)}}))
        def build():
            return c.build(d,d/'before',d/'after',d/'proof',rules)
        def select(rev_arg=rev,rules_arg=rules):
            return c.select(d,rev_arg,rules_arg,batch=2)
        targets(candidates);fresh(candidates)
        assert build()
        assert select()
        out=list(c.rows(d/'bounded.csv',c.FIELDS))
        assert out==candidates[:2]
        # Remaining exact current rows, even if an identity later changes.
        targets(candidates[1:])
        assert select() and list(c.rows(d/'bounded.csv',c.FIELDS))==candidates[1:3]
        targets([candidates[1]|{'name':'Changed'},candidates[2],candidates[3]])
        assert not select() and not (d/'bounded.csv').exists()
        targets(candidates)
        assert not select('b'*32) and not select(rev,'b'*64)
        cache=d/'photo-checkpoint/candidates.csv'
        cache.write_text(cache.read_text()+'\ninvalid')
        assert not select()
        assert build()
        # Tampered cache, even with a rewritten digest, is rejected.
        manifest=d/'photo-checkpoint/manifest.json'
        invalid=candidates[:3];invalid[0]=invalid[0]|{'photo_url':invalid[1]['photo_url']}
        write(cache,c.FIELDS,invalid)
        metadata=json.loads(manifest.read_text());metadata['sha256']=c.digest(cache)
        manifest.write_text(json.dumps(metadata))
        try: select()
        except ValueError: pass
        else: raise AssertionError('Invalid photo identity accepted')
        assert not (d/'bounded.csv').exists()
        # Source GET/HEAD proof missing or changed: do not save.
        (d/'proof').write_text('revision=')
        assert not build()
        (d/'proof').write_text('revision='+rev)
        (d/'after').write_text('HTTP/1.1 200 OK\nETag: "changed"\nContent-Length: 123\n')
        assert not build()
        print('PASS: verified source/rules photo reserve, exact missing-target filtering, exhaustion, changed revision/rules, corruption, wrong barcode and proof requirements')

def test_real_batch():
    """Exercise exactly 100,000 rows on both actual fresh and restored paths."""
    import os
    import re
    import subprocess
    import sys
    import textwrap
    assert c.BATCH == 100_000 and c.RESERVE >= c.BATCH+1
    root=Path(__file__).resolve().parents[1]
    workflow=(root/'.github/workflows/verified-vegan-auto-photos.yml').read_text()
    matcher=re.search(r"(?ms)^          cat > match\.py <<'PYTHON'\n(.*?)^          PYTHON$",workflow)
    fresh=re.search(r"(?ms)^          python - <<'PY'\n(          import csv, os\n          from match import canonical,photo_url,same_identity\n.*?)^          PY$",workflow)
    assert matcher and fresh
    cap=re.search(r'DO \$vv_photo_cap\$ BEGIN IF \(SELECT count\(\*\) FROM stage_photos\)>(\d+) THEN',workflow)
    assert cap and int(cap.group(1))==c.BATCH
    assert f"selected={c.BATCH}" in workflow and f"steps.screen.outputs.selected == '{c.BATCH}'" in workflow
    rules='a'*64
    with tempfile.TemporaryDirectory() as t:
        d=Path(t); (d/'output').mkdir()
        (d/'match.py').write_text(textwrap.dedent(matcher.group(1)))
        for label in ('before','after'):
            (d/label).write_text('HTTP/1.1 200 OK\nETag: "batch-fixture"\nContent-Length: 123\n')
        rev=revision(d/'before'); (d/'proof').write_text('revision='+rev+'\n')
        def records():
            for i in range(c.BATCH+1):
                raw='0400638'+str(i).zfill(6)
                code=raw+str((-sum(int(n)*(3 if j%2==0 else 1) for j,n in enumerate(raw[::-1])))%10)
                folder='/'.join((code[:3],code[3:6],code[6:9],code[9:]))
                url='https://world.openfoodfacts.org/product/'+code
                yield dict(source='IDENTITY',code=code,country='',name='Fixture '+str(i),brand='Fixture',url=url,photo_url='https://images.openfoodfacts.org/images/products/'+folder+'/front_en.2.400.jpg',photo_source=url,photo_license=c.LICENSE)
        write(d/'output/image-candidates.csv',c.FIELDS,records())
        write(d/'missing.csv',c.TARGET,({k:r[k] for k in c.TARGET} for r in records()))
        (d/'output/summary.json').write_text(json.dumps({'source_rows':100000,'candidate_rows':{'IDENTITY':c.BATCH+1}}))
        out=d/'github-output'
        subprocess.run([sys.executable,'-c',textwrap.dedent(fresh.group(1))],cwd=d,env=dict(os.environ,GITHUB_OUTPUT=str(out)),check=True)
        assert out.read_text()==f'selected={c.BATCH}\n'
        assert sum(1 for _ in c.rows(d/'bounded.csv',c.FIELDS))==c.BATCH
        assert c.build(d,d/'before',d/'after',d/'proof',rules)
        assert c.select(d,rev,rules)
        assert sum(1 for _ in c.rows(d/'bounded.csv',c.FIELDS))==c.BATCH
        # After one target is gone, the last eligible row must replace it, not
        # be lost or duplicate an already filled photo.
        remaining=records(); next(remaining)
        write(d/'missing.csv',c.TARGET,({k:r[k] for k in c.TARGET} for r in remaining))
        assert c.select(d,rev,rules)
        assert sum(1 for _ in c.rows(d/'bounded.csv',c.FIELDS))==c.BATCH
        remaining=records(); next(remaining); next(remaining)
        write(d/'missing.csv',c.TARGET,({k:r[k] for k in c.TARGET} for r in remaining))
        assert not c.select(d,rev,rules) and not (d/'bounded.csv').exists()
    print('PASS: actual fresh and checkpoint paths enforce 100,000 rows and exact current missing-target filtering')

if __name__=='__main__':
    test_real_batch()
    main()
