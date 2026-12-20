import csv,gzip,json,runpy,sys,tempfile
from pathlib import Path
from unittest.mock import patch
import subprocess
def gtin(prefix):
    return prefix+str((-sum(int(v)*(3 if i%2==0 else 1) for i,v in enumerate(reversed(prefix))))%10)
codes=[gtin('40063813339'+str(i)) for i in range(8)]
def row(i,kind,**extra): return {'code':codes[i],'product_name':'Fixture '+str(i),'brands':'Fixture Brand','product_type':kind,**extra}
sources={'openbeautyfacts':[row(0,'beauty'),row(1,'beauty'),row(2,'beauty'),row(2,'beauty',brands=''),row(3,'beauty')],'openproductsfacts':[row(1,'product'),row(4,'product')],'openpetfoodfacts':[row(5,'petfood'),row(6,'petfood',product_name='Unknown')]}
def run_export(fail=None):
    with tempfile.TemporaryDirectory() as d:
        root=Path(d);existing=root/'existing.txt';existing.write_text(codes[3].zfill(14)+'\n')
        def fake_curl(cmd,check):
            url=cmd[-1];domain=next(k for k in sources if k in url)
            if domain==fail: raise subprocess.CalledProcessError(1,cmd)
            with gzip.open(cmd[cmd.index('-o')+1],'wt',encoding='utf-8') as f:
                for r in sources[domain]: f.write(json.dumps(r)+'\n')
        with patch('subprocess.run',fake_curl),patch.object(sys,'argv',['screen',d,str(existing)]):
            if fail:
                try: runpy.run_path(str(Path(__file__).with_name('vv_nonfood_identity_screen.py')))
                except SystemExit: pass
                else: raise AssertionError('source failure accepted')
                assert not (root/'identities.csv').exists()
            else:
                runpy.run_path(str(Path(__file__).with_name('vv_nonfood_identity_screen.py')))
                rows=list(csv.DictReader((root/'identities.csv').open()))
                assert {r['code'] for r in rows}=={codes[i].zfill(14) for i in (0,4,5)},rows
                assert all('ingredients' not in r and 'image_url' not in r and 'status' not in r for r in rows)
run_export()
run_export('openproductsfacts')
print('PASS mocked exports: exact identity, existing-key exclusion, conflicting duplicates, absent evidence, failed-source failclosed')
