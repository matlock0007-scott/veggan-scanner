-- Record credit automatically for valid exact-barcode OFF photos present on initial import.
-- The existing hourly photo-update workflow still records its real preview run IDs.
SET LOCAL lock_timeout='4s';
ALTER TABLE public.vv_bulk_image_attribution RENAME COLUMN legacy_reconciled_at TO url_reconciled_at;
CREATE FUNCTION public.vv_credit_imported_off_photo()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE m text[]; image_code text; source_name text;
BEGIN
 m:=regexp_match(NEW.image,'^https://images[.]openfoodfacts[.]org/images/products/([0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5}|[0-9]{8})/front(?:_[a-z]{2,3})?[.][0-9]+[.](?:100|200|400)[.]jpg$');
 IF m IS NULL THEN RETURN NEW; END IF;
 image_code:=replace(m[1],'/','');
 IF public.vv_barcode_key(NEW.code) IS NULL OR public.vv_barcode_key(image_code) IS DISTINCT FROM public.vv_barcode_key(NEW.code) OR ltrim(image_code,'0')<>ltrim(NEW.code,'0') THEN RETURN NEW; END IF;
 source_name:=CASE TG_TABLE_NAME WHEN 'vv_bulk_off' THEN 'OFF' WHEN 'vv_bulk_usda' THEN 'USDA' ELSE NULL END;
 IF source_name IS NULL THEN RETURN NEW; END IF;
 INSERT INTO public.vv_bulk_image_attribution(source,code,country,photo_url,photo_source,photo_license,preview_run_id,url_reconciled_at)
 VALUES(source_name,NEW.code,NEW.country,NEW.image,'https://world.openfoodfacts.org/product/'||image_code,'CC BY-SA (Open Food Facts contributors)',NULL,now())
 ON CONFLICT(source,code,country) DO NOTHING;
 RETURN NEW;
END
$$;
REVOKE EXECUTE ON FUNCTION public.vv_credit_imported_off_photo() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER vv_credit_initial_off_photo AFTER INSERT ON public.vv_bulk_off FOR EACH ROW WHEN (NEW.image LIKE 'https://images.openfoodfacts.org/images/products/%') EXECUTE FUNCTION public.vv_credit_imported_off_photo();
CREATE TRIGGER vv_credit_initial_usda_photo AFTER INSERT ON public.vv_bulk_usda FOR EACH ROW WHEN (NEW.image LIKE 'https://images.openfoodfacts.org/images/products/%') EXECUTE FUNCTION public.vv_credit_imported_off_photo();