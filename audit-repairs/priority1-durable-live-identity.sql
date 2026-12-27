-- Durable, service-only exact GTIN identity cache. Existing public read-only layer.
SET LOCAL lock_timeout='4s';
ALTER TABLE public.vv_catalog_identity ADD CONSTRAINT vv_catalog_identity_typed_source_check
CHECK (
 source_url ~ ('^https://world[.]' || CASE product_type WHEN 'food' THEN 'openfoodfacts' WHEN 'beauty' THEN 'openbeautyfacts' WHEN 'product' THEN 'openproductsfacts' WHEN 'petfood' THEN 'openpetfoodfacts' ELSE 'invalid-source' END || '[.]org/product/[0-9]{8,14}$')
 AND product_type IN ('food','beauty','product','petfood')
) NOT VALID;
ALTER TABLE public.vv_catalog_identity DROP CONSTRAINT vv_catalog_identity_source_url_check;

CREATE TABLE public.vv_live_identity_budget (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 budget_day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
 used_today integer NOT NULL DEFAULT 0 CHECK(used_today BETWEEN 0 AND 1000),
 used_total integer NOT NULL DEFAULT 0 CHECK(used_total BETWEEN 0 AND 100000)
);
ALTER TABLE public.vv_live_identity_budget ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_live_identity_budget FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.vv_live_identity_budget TO service_role;
INSERT INTO public.vv_live_identity_budget(singleton) VALUES(true);

CREATE FUNCTION public.vv_save_live_identity_v1(
 p_code text,p_name text,p_brand text,p_type text,p_source_url text,p_language text DEFAULT NULL
) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE
 k text:=public.vv_barcode_key(p_code); expected_prefix text; budget public.vv_live_identity_budget%ROWTYPE;
 today date:=(now() AT TIME ZONE 'UTC')::date; codes text[]; raw_estimate bigint; affected integer;
BEGIN
 IF k IS NULL OR k<>lpad(p_code,14,'0') OR p_type IS NULL OR p_type NOT IN ('food','beauty','product','petfood')
 OR p_name IS NULL OR p_brand IS NULL OR length(btrim(p_name)) NOT BETWEEN 3 AND 300 OR length(btrim(p_brand)) NOT BETWEEN 2 AND 200
 OR p_name ~ '[[:cntrl:]<>]' OR p_brand ~ '[[:cntrl:]<>]'
 OR lower(btrim(p_name)) ~ '^(unknown|product|not available|n/?a|none|undefined)$'
 OR lower(btrim(p_brand)) ~ '^(unknown|unbranded|not available|n/?a|none|undefined)$' THEN RETURN 'invalid_identity'; END IF;
 expected_prefix:='https://world.'||CASE p_type WHEN 'food' THEN 'openfoodfacts' WHEN 'beauty' THEN 'openbeautyfacts' WHEN 'product' THEN 'openproductsfacts' WHEN 'petfood' THEN 'openpetfoodfacts' END||'.org/product/';
 IF p_source_url IS NULL OR left(p_source_url,length(expected_prefix))<>expected_prefix
 OR substr(p_source_url,length(expected_prefix)+1) !~ '^[0-9]{8,14}$'
 OR lpad(substr(p_source_url,length(expected_prefix)+1),14,'0')<>k
 OR public.vv_barcode_key(substr(p_source_url,length(expected_prefix)+1)) IS DISTINCT FROM k THEN RETURN 'invalid_source'; END IF;
 IF EXISTS(SELECT 1 FROM public.vv_catalog_identity WHERE code=k) THEN RETURN 'already_saved'; END IF;
 SELECT array_agg(substr(k,15-n)) INTO codes FROM unnest(ARRAY[8,12,13,14]) n WHERE lpad(substr(k,15-n),14,'0')=k;
 IF EXISTS(SELECT 1 FROM public.products WHERE public.vv_barcode_key(barcode)=k)
 OR EXISTS(SELECT 1 FROM public.vv_bulk_off WHERE code=ANY(codes))
 OR EXISTS(SELECT 1 FROM public.vv_bulk_usda WHERE code=ANY(codes)) THEN RETURN 'existing_catalog'; END IF;
 SELECT * INTO budget FROM public.vv_live_identity_budget WHERE singleton FOR UPDATE;
 IF NOT FOUND THEN RETURN 'budget_unavailable'; END IF;
 IF budget.used_total>=100000 OR (budget.budget_day=today AND budget.used_today>=1000) OR pg_catalog.pg_database_size(pg_catalog.current_database())>=5368709120 THEN RETURN 'capacity_hold'; END IF;
 -- Conservative raw-row estimate; 200k buffer beneath owner 5M ceiling.
 SELECT sum(greatest(reltuples,0))::bigint INTO raw_estimate FROM pg_catalog.pg_class WHERE oid IN ('public.vv_catalog_identity'::regclass,'public.vv_bulk_off'::regclass,'public.vv_bulk_usda'::regclass,'public.products'::regclass);
 IF raw_estimate>=4800000 THEN RETURN 'capacity_hold'; END IF;
 -- Repeat after the writer lock for concurrent exact lookups.
 IF EXISTS(SELECT 1 FROM public.products WHERE public.vv_barcode_key(barcode)=k)
 OR EXISTS(SELECT 1 FROM public.vv_bulk_off WHERE code=ANY(codes))
 OR EXISTS(SELECT 1 FROM public.vv_bulk_usda WHERE code=ANY(codes)) THEN RETURN 'existing_catalog'; END IF;
 INSERT INTO public.vv_catalog_identity(code,name,brand,product_type,label_language,source_url,source_date)
 VALUES(k,btrim(p_name),btrim(p_brand),p_type,CASE WHEN p_language ~ '^[a-z]{2,3}$' THEN p_language ELSE NULL END,p_source_url,today::text)
 ON CONFLICT(code) DO NOTHING;
 GET DIAGNOSTICS affected=ROW_COUNT;
 IF affected=0 THEN RETURN 'already_saved'; END IF;
 UPDATE public.vv_live_identity_budget SET budget_day=today,used_today=CASE WHEN budget.budget_day=today THEN budget.used_today+1 ELSE 1 END,used_total=budget.used_total+1 WHERE singleton;
 RETURN 'saved';
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_save_live_identity_v1(text,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vv_save_live_identity_v1(text,text,text,text,text,text) TO service_role;

-- Validation applied separately after confirming existing rows match the predicate.
-- ALTER TABLE public.vv_catalog_identity VALIDATE CONSTRAINT vv_catalog_identity_typed_source_check;
