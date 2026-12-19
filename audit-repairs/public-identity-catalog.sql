-- Review-only public product identity catalog; no private submissions or proposed_data exposed.
BEGIN;
CREATE TABLE IF NOT EXISTS public.vv_catalog_identity (
  code text PRIMARY KEY CHECK(code ~ '^[0-9]{14}
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 300),
  brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 1 AND 200),
  product_type text NOT NULL CHECK(product_type IN ('food','beauty','petfood','product','unknown')),
  label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
  source_url text NOT NULL CHECK(source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vv_catalog_identity TO service_role;
DROP POLICY IF EXISTS vv_catalog_identity_read ON public.vv_catalog_identity;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND code <> '00000000000000'),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 300),
  brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 1 AND 200),
  product_type text NOT NULL CHECK(product_type IN ('food','beauty','petfood','product','unknown')),
  label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
  source_url text NOT NULL CHECK(source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=code),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND code <> '00000000000000'),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 300),
  brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 1 AND 200),
  product_type text NOT NULL CHECK(product_type IN ('food','beauty','petfood','product','unknown')),
  label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
  source_url text NOT NULL CHECK(source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND lpad(barcode,14,'0') <> '00000000000000'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND code <> '00000000000000'),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 300),
  brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 1 AND 200),
  product_type text NOT NULL CHECK(product_type IN ('food','beauty','petfood','product','unknown')),
  label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
  source_url text NOT NULL CHECK(source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=code),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
 AND code <> '00000000000000'),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 300),
  brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 1 AND 200),
  product_type text NOT NULL CHECK(product_type IN ('food','beauty','petfood','product','unknown')),
  label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
  source_url text NOT NULL CHECK(source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'),
  source_date text,
  country text CHECK(country IS NULL OR country ~ '^en:[a-z][a-z-]+$')
);
ALTER TABLE public.vv_catalog_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_catalog_identity FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_catalog_identity TO anon,authenticated;
CREATE POLICY vv_catalog_identity_read ON public.vv_catalog_identity FOR SELECT TO anon,authenticated USING (true);
-- Copy only explicitly sourced, pending OFF identity metadata. Never copy user-submitted
-- fields, ingredients, photos, proposed_data, or private source_data.
INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date,country)
SELECT DISTINCT ON (lpad(barcode,14,'0')) lpad(barcode,14,'0'),btrim(product_name),btrim(brand),'food',NULL,source_url,NULL,NULL
FROM public.vv_product_catalog
WHERE source='Open Food Facts' AND review_status='pending'
AND barcode ~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
AND length(btrim(product_name)) BETWEEN 1 AND 300 AND length(btrim(brand)) BETWEEN 1 AND 200
AND source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$'
AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=lpad(barcode,14,'0')
AND (SELECT sum(substr(lpad(barcode,14,'0'),i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10=0
ORDER BY lpad(barcode,14,'0'),barcode
ON CONFLICT DO NOTHING;
COMMIT;
