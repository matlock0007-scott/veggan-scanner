-- Backfill the verified missing reason, preserving status and all other product evidence.
UPDATE public.products
SET vegan_reason='No reliable complete ingredient list is stored for this exact barcode. Check the package label or obtain the manufacturer ingredient list before assigning Vegan or Not Vegan.'
WHERE barcode='810057291753' AND vegan_status='Needs Verification' AND nullif(btrim(coalesce(ingredients,'')),'') IS NULL AND nullif(btrim(coalesce(vegan_reason,'')),'') IS NULL;
ALTER TABLE public.products ADD CONSTRAINT vv_products_needs_verification_has_reason
CHECK (vegan_status IS DISTINCT FROM 'Needs Verification' OR nullif(btrim(coalesce(vegan_reason,'')),'') IS NOT NULL);