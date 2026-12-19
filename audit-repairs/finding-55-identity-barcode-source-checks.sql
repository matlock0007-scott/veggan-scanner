-- Match the existing exact-barcode identity lookup contract at the persistence boundary.
-- This prevents unreachable identity rows from being counted as successfully imported products.
SET LOCAL lock_timeout='4s';
ALTER TABLE public.vv_catalog_identity ADD CONSTRAINT vv_catalog_identity_valid_canonical_key
CHECK (public.vv_barcode_key(code) IS NOT NULL AND public.vv_barcode_key(code)=code);
ALTER TABLE public.vv_catalog_identity ADD CONSTRAINT vv_catalog_identity_source_key_matches
CHECK (lpad(regexp_replace(source_url,'^.*/',''),14,'0')=code);