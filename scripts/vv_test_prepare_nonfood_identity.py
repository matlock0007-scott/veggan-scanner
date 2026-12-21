import csv,json,unittest,tempfile
from pathlib import Path
from vv_prepare_nonfood_identity import *

def raw_code(n):
    body=str(n).zfill(12)
    check=(-sum(int(v)*(3 if i%2==0 else 1) for i,v in enumerate(reversed(body))))%10
    return body+str(check)

def row(n,kind):
    raw=raw_code(n); domain=PROJECTS[kind]
    result=dict.fromkeys(FIELDS,"")
    result.update(code=canonical(raw),source_code=raw,product_type=kind,name="Sample product "+str(n),brand="Sample brand",source_url=f"https://world.{domain}.org/product/{raw}",source_name=domain,status="Needs Verification",ingredients="milk",image_url="https://not-licensed.invalid/a",language="en")
    return result

def fixture(folder,records):
    sources={}
    for kind,domain in PROJECTS.items():
        selected=records.get(kind,[])
        sources[kind]={"download":f"https://static.{domain}.org/data/{domain}-products.jsonl.gz","counts":{"source_rows":max(1,len(selected))},"new_unique_barcodes":len(selected)}
        with (folder/(kind+"-identity-preview.csv")).open("w",newline="") as f:
            w=csv.DictWriter(f,fieldnames=FIELDS);w.writeheader();w.writerows(selected)
    (folder/"summary.json").write_text(json.dumps(dict(sources=sources,complete_source_set=True,partial_candidates_held=0,new_unique_barcodes=sum(len(v) for v in records.values()))))
    (folder/"existing.txt").write_text("")

class Tests(unittest.TestCase):
    def setUp(self):
        self.t=tempfile.TemporaryDirectory();self.folder=Path(self.t.name); self.output=self.folder/"bounded.csv"
    def tearDown(self):self.t.cleanup()
    def run_prepare(self,cap=1000):return prepare(self.folder,self.folder/"existing.txt",self.output,cap)
    def test_valid_three_types_and_safe_identity_only_projection(self):
        rows=[row(1,"beauty"),row(2,"product"),row(3,"petfood")]
        fixture(self.folder,{r["product_type"]:[r] for r in rows})
        chosen=self.run_prepare()
        self.assertEqual(len(chosen),3)
        self.assertEqual(set(chosen[0]),set(OUT_FIELDS))
        self.assertEqual(chosen[0]["label_language"],"")
        self.assertNotIn("ingredients",chosen[0]);self.assertNotIn("image_url",chosen[0]);self.assertNotIn("status",chosen[0])
    def test_existing_and_cap(self):
        fixture(self.folder,{"beauty":[row(i,"beauty") for i in range(1,1004)]})
        (self.folder/"existing.txt").write_text(canonical(raw_code(1))+"\n")
        result=self.run_prepare()
        self.assertEqual(len(result),1000)
        self.assertNotIn(canonical(raw_code(1)),[r["code"] for r in result])
    def test_partial_export_fails(self):
        fixture(self.folder,{"beauty":[row(1,"beauty")]})
        file=self.folder/"summary.json";r=json.loads(file.read_text());r["sources"]["petfood"]["download"]=None;file.write_text(json.dumps(r))
        with self.assertRaises(ValueError):self.run_prepare()
        self.assertFalse(self.output.exists())
    def test_old_incomplete_or_held_preview_flags_rejected(self):
        for flags in ({},{"complete_source_set":False,"partial_candidates_held":0},{"complete_source_set":True,"partial_candidates_held":1},{"complete_source_set":True,"partial_candidates_held":False}):
            fixture(self.folder,{"beauty":[row(1,"beauty")]})
            file=self.folder/"summary.json";r=json.loads(file.read_text());r.pop("complete_source_set");r.pop("partial_candidates_held");r.update(flags);file.write_text(json.dumps(r))
            with self.assertRaises(ValueError):self.run_prepare()
            self.assertFalse(self.output.exists())
    def test_duplicate_cross_source_rejected(self):
        fixture(self.folder,{"beauty":[row(1,"beauty")],"product":[row(1,"product")]})
        with self.assertRaises(ValueError):self.run_prepare()
    def test_wrong_project_status_source_or_identity(self):
        for changes in [{"source_url":"https://world.openfoodfacts.org/product/"+raw_code(1)},{"status":"Vegan"},{"product_type":"food"},{"brand":"unknown brand"},{"code":"0"*14},{"name":"Invalid\x85name"},{"source_name":"openfoodfacts"}]:
            fixture(self.folder,{"beauty":[{**row(1,"beauty"),**changes}]})
            with self.assertRaises(ValueError):self.run_prepare()
            self.assertFalse(self.output.exists())
    def test_count_mismatch(self):
        fixture(self.folder,{"beauty":[row(1,"beauty")]})
        file=self.folder/"summary.json";r=json.loads(file.read_text());r["new_unique_barcodes"]=2;file.write_text(json.dumps(r))
        with self.assertRaises(ValueError):self.run_prepare()
    def test_cap_guard(self):
        fixture(self.folder,{"beauty":[row(1,"beauty")]})
        with self.assertRaises(ValueError):self.run_prepare(1001)
if __name__=="__main__":unittest.main()
