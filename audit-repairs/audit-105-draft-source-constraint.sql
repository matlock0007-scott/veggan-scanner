-- REVIEW ONLY. Do not run until the licensed public derivative export/attribution and app deployment are verified, reviewers approve the rollout and no catalog writer is active/queued.
-- Existing source key, barcode checksum, primary key, RLS and permissions stay unchanged.
BEGIN;
ALTER TABLE public.vv_catalog_identity
 ADD CONSTRAINT vv_catalog_identity_type_source_draft_check CHECK (source_url IS NOT NULL AND (CASE product_type WHEN 'food' THEN source_url ~ '^https://world[.]openfoodfacts[.]org/product/[0-9]{8,14}$' WHEN 'beauty' THEN source_url ~ '^https://world[.]openbeautyfacts[.]org/product/[0-9]{8,14}$' WHEN 'petfood' THEN source_url ~ '^https://world[.]openpetfoodfacts[.]org/product/[0-9]{8,14}$' WHEN 'product' THEN source_url ~ '^https://world[.]openproductsfacts[.]org/product/[0-9]{8,14}$' ELSE false END)) NOT VALID;
ALTER TABLE public.vv_catalog_identity VALIDATE CONSTRAINT vv_catalog_identity_type_source_draft_check;
ALTER TABLE public.vv_catalog_identity DROP CONSTRAINT vv_catalog_identity_source_url_check;
ALTER TABLE public.vv_catalog_identity RENAME CONSTRAINT vv_catalog_identity_type_source_draft_check TO vv_catalog_identity_source_url_check;
COMMIT;
-- Photos deliberately excluded: verify sister-project image terms and source-specific attribution/host checks first.
