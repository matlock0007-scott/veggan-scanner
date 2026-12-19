-- Preserve provenance for legacy URL-based attribution reconciliation without inventing a workflow run ID.
SET LOCAL lock_timeout='4s';
ALTER TABLE public.vv_bulk_image_attribution ADD COLUMN legacy_reconciled_at timestamptz;
ALTER TABLE public.vv_bulk_image_attribution ALTER COLUMN preview_run_id DROP NOT NULL;
ALTER TABLE public.vv_bulk_image_attribution ADD CONSTRAINT vv_bulk_image_attribution_provenance_required
CHECK (preview_run_id IS NOT NULL OR legacy_reconciled_at IS NOT NULL);

-- Backfill only legacy, strictly barcode-matched OFF CDN front photos.
-- The source URL is reconstructed from the exact image path barcode; no preview ID is claimed.
WITH missing AS (
SELECT 'OFF' AS source,o.code,o.country,o.image FROM public.vv_bulk_off o LEFT JOIN public.vv_bulk_image_attribution a ON a.source='OFF' AND a.code=o.code AND a.country=o.country WHERE nullif(btrim(o.image),'') IS NOT NULL AND a.code IS NULL
UNION ALL SELECT 'USDA',o.code,o.country,o.image FROM public.vv_bulk_usda o LEFT JOIN public.vv_bulk_image_attribution a ON a.source='USDA' AND a.code=o.code AND a.country=o.country WHERE nullif(btrim(o.image),'') IS NOT NULL AND a.code IS NULL),
parsed AS (SELECT *,regexp_match(image,'^https://images[.]openfoodfacts[.]org/images/products/([0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5}|[0-9]{8})/front(?:_[a-z]{2,3})?[.][0-9]+[.](?:100|200|400)[.]jpg$') AS m FROM missing)
, inserted AS (
INSERT INTO public.vv_bulk_image_attribution(source,code,country,photo_url,photo_source,photo_license,preview_run_id,legacy_reconciled_at)
SELECT source,code,country,image,'https://world.openfoodfacts.org/product/'||replace(m[1],'/',''),'CC BY-SA (Open Food Facts contributors)',NULL,now()
FROM parsed WHERE m IS NOT NULL AND public.vv_barcode_key(code) IS NOT NULL AND public.vv_barcode_key(replace(m[1],'/',''))=public.vv_barcode_key(code) AND ltrim(replace(m[1],'/',''),'0')=ltrim(code,'0')
ON CONFLICT(source,code,country) DO NOTHING RETURNING source
)
SELECT source,count(*) AS credits_added FROM inserted GROUP BY source;