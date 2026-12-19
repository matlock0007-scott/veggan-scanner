-- Review-only. Food source tables were populated by the English-food import paths.
-- Explicit values are a legacy provenance assumption; validate sample historical labels before deployment.
BEGIN;
ALTER TABLE public.vv_bulk_off ADD COLUMN IF NOT EXISTS product_type text NOT NULL DEFAULT 'food' CHECK(product_type IN ('food','beauty','petfood','product','unknown'));
ALTER TABLE public.vv_bulk_off ADD COLUMN IF NOT EXISTS label_language text NOT NULL DEFAULT 'en' CHECK(label_language ~ '^[a-z]{2,3}$');
ALTER TABLE public.vv_bulk_usda ADD COLUMN IF NOT EXISTS product_type text NOT NULL DEFAULT 'food' CHECK(product_type='food');
ALTER TABLE public.vv_bulk_usda ADD COLUMN IF NOT EXISTS label_language text NOT NULL DEFAULT 'en' CHECK(label_language ~ '^[a-z]{2,3}$');
COMMIT;
