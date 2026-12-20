-- Review-only migration: deploy only after app lookup is available and no bulk writer is active.
BEGIN;
SET LOCAL lock_timeout='10s';
SET LOCAL statement_timeout='5min';
LOCK TABLE public.vv_catalog_identity IN ACCESS EXCLUSIVE MODE;
ALTER TABLE public.vv_catalog_identity
 ADD CONSTRAINT vv_catalog_identity_type_source_check CHECK (
  source_url ~ CASE product_type
   WHEN 'food' THEN '^https://world[.]openfoodfacts[.]org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
   WHEN 'unknown' THEN '^https://world[.]openfoodfacts[.]org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
   WHEN 'beauty' THEN '^https://world[.]openbeautyfacts[.]org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
   WHEN 'petfood' THEN '^https://world[.]openpetfoodfacts[.]org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
   WHEN 'product' THEN '^https://world[.]openproductsfacts[.]org/product/([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$'
   ELSE '^$' END
  AND public.vv_barcode_key(regexp_replace(source_url,'^.*/','')) IS NOT NULL
  AND public.vv_barcode_key(regexp_replace(source_url,'^.*/',''))=code
 );
ALTER TABLE public.vv_catalog_identity DROP CONSTRAINT vv_catalog_identity_source_url_check;
COMMENT ON TABLE public.vv_catalog_identity IS 'Public, independently exportable identity-only open data derived from Open Food Facts, Open Beauty Facts, Open Pet Food Facts and Open Products Facts, under ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/). Type-specific source_url is retained on every record. No verified vegan claims or imported images.';
COMMIT;
