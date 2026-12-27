import unittest
from vv_export_open_catalog import page_params, export_rows, key_of, TABLES, read_public_key
from pathlib import Path
import tempfile

class TestExport(unittest.TestCase):
    def test_short_page_and_multiple_markets(self):
        data = [
            {"code":"00000000000017", "country":"en:a", "image":"https://images.openfoodfacts.org/a"},
            {"code":"00000000000017", "country":"en:b", "image":"https://some-other.invalid/photo"},
            {"code":"00000000000024", "country":"en:a", "image":""},
        ]
        seen = []
        def get(table,cursor,limit):
            seen.append(cursor)
            return [r for r in data if cursor is None or key_of(table,r)>cursor][:1]
        exported = list(export_rows("vv_bulk_off",get,lambda _:None,1000))
        self.assertEqual(len(exported),3)
        self.assertEqual(exported[0]["image"],data[0]["image"])
        self.assertIsNone(exported[1]["image"])
        self.assertEqual(exported[2]["image"],"")
        self.assertEqual(len(seen),4)
        self.assertEqual(seen[1],("00000000000017","en:a"))
    def test_single_key(self):
        data = [{"code":"00000000000017"},{"code":"00000000000024"}]
        self.assertEqual(list(export_rows("vv_catalog_identity",lambda t,c,l:[r for r in data if c is None or key_of(t,r)>c][:1],lambda _:None)),data)
    def test_params(self):
        p=page_params("vv_bulk_off",("00000000000017","en:a"))
        self.assertEqual(p["or"],"(code.gt.00000000000017,and(code.eq.00000000000017,country.gt.en:a))")
        self.assertEqual(p["order"],"code.asc,country.asc")
        self.assertEqual(page_params("vv_catalog_identity",("00000000000017",))["code"],"gt.00000000000017")
        self.assertEqual(set(TABLES),{"vv_bulk_off","vv_catalog_identity","vv_catalog_identity_photo","vv_live_open_evidence"})
    def test_saved_evidence_public_export(self):
        p=page_params("vv_live_open_evidence",("00000000000017",),2)
        self.assertEqual(p["code"],"gt.00000000000017")
        self.assertEqual(p["order"],"code.asc")
        self.assertEqual(p["limit"],"2")
        for field in ("ingredients_text","photo_url","source_url","screen_status","screen_version","conflict"):
            self.assertIn(field,p["select"].split(","))
        rows=[{"code":"00000000000017","screen_status":"Needs Verification"},{"code":"00000000000024","screen_status":"Not Vegan"}]
        self.assertEqual(list(export_rows("vv_live_open_evidence",lambda t,c,l:[r for r in rows if c is None or key_of(t,r)>c][:1],lambda _:None)),rows)
    def test_bad_cursor_and_unlisted_table(self):
        for cursor in [("abc","en:a"),("00000000000017","en:a),and(foo")]:
            with self.assertRaises(ValueError):
                page_params("vv_bulk_off",cursor)
        with self.assertRaises(KeyError):
            page_params("vv_profiles")
    def test_duplicate(self):
        row={"code":"00000000000017"}
        with self.assertRaises(ValueError):
            list(export_rows("vv_catalog_identity",lambda t,c,l:[row,row],lambda _:None))
        with self.assertRaises(ValueError):
            list(export_rows("vv_catalog_identity",lambda t,c,l:[row],lambda _:None))
    def test_public_key_only(self):
        with tempfile.TemporaryDirectory() as d:
            app=Path(d)/"index.html"
            app.write_text("const BASE='https://bluaqqfcsjudoiaxkbjn.supabase.co',KEY='sb_publishable_test'")
            self.assertEqual(read_public_key(app),"sb_publishable_test")
            app.write_text("const BASE='https://bluaqqfcsjudoiaxkbjn.supabase.co',KEY='sb_secret_test'")
            with self.assertRaises(ValueError):
                read_public_key(app)
if __name__=="__main__":
    unittest.main()
