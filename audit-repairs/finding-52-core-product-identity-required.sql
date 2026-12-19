-- Exact UPC corroborated by manufacturer-provided SmartLabel:
-- https://smartlabel.labelinsight.com/product/4909861/ingredients
UPDATE public.products SET brand='Signature Select'
WHERE barcode='021130087143' AND nullif(btrim(coalesce(brand,'')),'') IS NULL AND vegan_status='Not Vegan';
ALTER TABLE public.products ADD CONSTRAINT vv_products_confirmed_identity_nonblank
CHECK (nullif(btrim(coalesce(product_name,'')),'') IS NOT NULL AND nullif(btrim(coalesce(brand,'')),'') IS NOT NULL);