-- Review-only. Benchmark on a test copy before production.
-- Trigram indexes preserve existing case-insensitive substring matching (including
-- brand and flavor). English full-text stemming alone is not a lossless replacement.
BEGIN;
SET LOCAL lock_timeout='10s';
SET LOCAL statement_timeout='10min';
DO $$ BEGIN IF pg_database_size(current_database()) >= 300*1024*1024
THEN RAISE EXCEPTION 'Capacity guard: do not add indexes until storage permits'; END IF; END $$;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
-- Resolve the extension's installed schema explicitly, without assuming it is extensions.
DO $$
DECLARE ext_schema text;
BEGIN
  SELECT n.nspname INTO ext_schema FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace WHERE e.extname='pg_trgm';
  EXECUTE format('CREATE INDEX IF NOT EXISTS vv_bulk_off_name_trgm ON public.vv_bulk_off USING gin (name %I.gin_trgm_ops)',ext_schema);
  EXECUTE format('CREATE INDEX IF NOT EXISTS vv_bulk_off_brand_trgm ON public.vv_bulk_off USING gin (brand %I.gin_trgm_ops)',ext_schema);
  EXECUTE format('CREATE INDEX IF NOT EXISTS vv_bulk_usda_name_trgm ON public.vv_bulk_usda USING gin (name %I.gin_trgm_ops)',ext_schema);
  EXECUTE format('CREATE INDEX IF NOT EXISTS vv_bulk_usda_brand_trgm ON public.vv_bulk_usda USING gin (brand %I.gin_trgm_ops)',ext_schema);
  IF pg_database_size(current_database()) > 350*1024*1024 THEN RAISE EXCEPTION 'Capacity guard: rollback index changes'; END IF;
END $$;
COMMIT;
-- Compare representative query with original 6192 ms / 57 results on Dec 19:
EXPLAIN (ANALYZE,BUFFERS) SELECT code,name,brand,country FROM public.vv_bulk_off WHERE country='en:united-states'
AND (name ILIKE '%noodle%' OR brand ILIKE '%noodle%') AND (name ILIKE '%rice%' OR brand ILIKE '%rice%') ORDER BY code,country LIMIT 500;
