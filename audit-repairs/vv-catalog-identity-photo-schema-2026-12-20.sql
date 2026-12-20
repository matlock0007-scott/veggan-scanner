-- Applied to production via Supabase migration vv_catalog_identity_photo_provenance on 2026-12-20.
-- Separate exact-identity photo metadata only; no vegan claims.
SET LOCAL lock_timeout = '5s';
CREATE TABLE public.vv_catalog_identity_photo (
  code text PRIMARY KEY REFERENCES public.vv_catalog_identity(code) ON DELETE CASCADE,
  identity_name text NOT NULL CHECK (length(btrim(identity_name)) BETWEEN 1 AND 300),
  identity_brand text NOT NULL CHECK (length(btrim(identity_brand)) BETWEEN 1 AND 200),
  identity_source_url text NOT NULL,
  photo_url text NOT NULL,
  photo_source text NOT NULL,
  photo_license text NOT NULL CHECK (photo_license = 'CC BY-SA (Open Food Facts contributors)'),
  preview_run_id bigint NOT NULL CHECK (preview_run_id > 0),
  imported_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vv_identity_photo_barcode CHECK (public.vv_barcode_key(code) IS NOT NULL AND public.vv_barcode_key(code) = code),
  CONSTRAINT vv_identity_photo_identity_source CHECK (
    identity_source_url ~ '^https://world[.]openfoodfacts[.]org/product/[0-9]{8,14}$'
    AND lpad(regexp_replace(identity_source_url, '^.*/', ''), 14, '0') = code),
  CONSTRAINT vv_identity_photo_source CHECK (
    photo_source ~ '^https://world[.]openfoodfacts[.]org/product/[0-9]{8,14}$'
    AND lpad(regexp_replace(photo_source, '^.*/', ''), 14, '0') = code),
  CONSTRAINT vv_identity_photo_exact_front CHECK (
    photo_url ~ '^https://images[.]openfoodfacts[.]org/images/products/([0-9]{8}|[0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5})/front(_[a-z]{2,3})?[.][0-9]{1,12}[.](100|200|400)[.]jpg$'
    AND ltrim(replace(regexp_replace(split_part(photo_url, '/images/products/', 2), '/front.*$', ''), '/', ''), '0') = ltrim(code, '0'))
);
ALTER TABLE public.vv_catalog_identity_photo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vv_catalog_identity_photo FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.vv_catalog_identity_photo TO anon, authenticated;
CREATE POLICY vv_identity_photo_public_read ON public.vv_catalog_identity_photo FOR SELECT TO anon, authenticated USING (true);
NOTIFY pgrst, 'reload schema';
