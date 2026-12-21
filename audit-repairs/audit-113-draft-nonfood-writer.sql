-- REVIEW ONLY, NO AUTOMATIC SCHEDULE OR LAUNCH.
-- Run only after source-type constraint and app lookup rollout, fresh complete
-- #112 preview, #113 identity projection, license disclosure and regression
-- checks are all verified. No active/queued conflicting catalog writer.
-- Invoke psql with ON_ERROR_STOP=1 from the directory holding bounded-nonfood.csv.
BEGIN;
SET LOCAL lock_timeout='10s';
SET LOCAL statement_timeout='5min';
LOCK TABLE public.vv_bulk_off,public.vv_bulk_usda,public.vv_catalog_identity IN SHARE ROW EXCLUSIVE MODE;
DO $$
BEGIN
 IF pg_database_size(current_database()) >= 5368709120 THEN
  RAISE EXCEPTION '5 GiB database safety ceiling reached';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint
    WHERE conrelid='public.vv_catalog_identity'::regclass
      AND conname='vv_catalog_identity_source_url_check' AND convalidated
      AND pg_get_constraintdef(oid) LIKE '%openbeautyfacts%'
      AND pg_get_constraintdef(oid) LIKE '%openpetfoodfacts%'
      AND pg_get_constraintdef(oid) LIKE '%openproductsfacts%') THEN
  RAISE EXCEPTION 'Non-food source contract is not installed and validated';
 END IF;
END $$;
CREATE TEMP TABLE stage_nonfood (LIKE public.vv_catalog_identity INCLUDING CONSTRAINTS INCLUDING INDEXES);
\copy stage_nonfood(code,name,brand,product_type,label_language,source_url,source_date,country) FROM 'bounded-nonfood.csv' WITH (FORMAT csv,HEADER true)
DO $$
BEGIN
 IF (SELECT count(*) FROM stage_nonfood)>1000 THEN RAISE EXCEPTION 'first controlled import cap exceeded'; END IF;
 IF EXISTS (SELECT 1 FROM stage_nonfood
  WHERE product_type NOT IN ('beauty','petfood','product')
    OR label_language IS NOT NULL OR source_date IS NOT NULL OR country IS NOT NULL
    OR NOT COALESCE(CASE product_type
      WHEN 'beauty' THEN source_url ~ '^https://world[.]openbeautyfacts[.]org/product/[0-9]{8,14}$'
      WHEN 'petfood' THEN source_url ~ '^https://world[.]openpetfoodfacts[.]org/product/[0-9]{8,14}$'
      WHEN 'product' THEN source_url ~ '^https://world[.]openproductsfacts[.]org/product/[0-9]{8,14}$'
      ELSE false END,false)
    OR public.vv_barcode_key(code) IS DISTINCT FROM code
    OR lpad(regexp_replace(source_url,'^.*/',''),14,'0') IS DISTINCT FROM code
    OR name ~ '[[:cntrl:]]' OR brand ~ '[[:cntrl:]]'
 ) THEN RAISE EXCEPTION 'Non-food source or identity projection invalid'; END IF;
END $$;
CREATE TEMP TABLE known_codes AS SELECT DISTINCT lpad(code,14,'0') AS code FROM
 (SELECT code::text FROM public.vv_bulk_off UNION ALL SELECT code::text FROM public.vv_bulk_usda
 UNION ALL SELECT barcode::text FROM public.products UNION ALL SELECT barcode::text FROM public.vv_product_catalog
 UNION ALL SELECT code::text FROM public.vv_alternative_catalog UNION ALL SELECT code::text FROM public.vv_catalog_identity) x
 WHERE code ~ '^[0-9]{8,14}$';
CREATE UNIQUE INDEX ON known_codes(code);
CREATE TEMP TABLE inserted_nonfood AS SELECT code,product_type FROM stage_nonfood WITH NO DATA;
WITH added AS (
 INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
 SELECT s.code,s.name,s.brand,s.product_type,s.label_language,s.source_url,s.source_date,s.country FROM stage_nonfood s
 WHERE NOT EXISTS (SELECT 1 FROM known_codes k WHERE k.code=s.code)
 ORDER BY s.code
 LIMIT (SELECT greatest(0,least(1000,5000000-count(*))) FROM known_codes)
 ON CONFLICT(code) DO NOTHING RETURNING code,product_type
) INSERT INTO inserted_nonfood SELECT code,product_type FROM added;
SELECT product_type,count(*) AS new_identity_only_codes FROM inserted_nonfood GROUP BY product_type;
SELECT count(*) AS new_distinct_catalog_codes FROM inserted_nonfood;
SELECT count(*) AS total_distinct_catalog_codes FROM (SELECT code FROM known_codes UNION SELECT code FROM inserted_nonfood) x;
DROP TABLE stage_nonfood,known_codes,inserted_nonfood;
DO $$ BEGIN IF pg_database_size(current_database())>5368709120 THEN RAISE EXCEPTION '5 GiB ceiling exceeded; rolling back'; END IF; END $$;
COMMIT;
SELECT 'Controlled non-food identity-only transaction committed' AS result;
