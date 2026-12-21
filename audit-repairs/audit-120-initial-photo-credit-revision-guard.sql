-- Audit #120: proposed import-only trigger hardening. Do not run while a catalog writer is active.
-- Existing function, triggers, permissions and matching logic preserved. No existing data is changed.
-- The current hourly photo writer rejects revision zero and more than 12 digits;
-- this older auto-credit trigger accepted them. No such rows found in live attributed photos.
-- Seven PostgreSQL expression fixtures passed on 2026-12-20 Pacific.
BEGIN;
SET LOCAL lock_timeout='4s';
CREATE OR REPLACE FUNCTION public.vv_credit_imported_off_photo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE m text[]; image_code text; source_name text;
BEGIN
 m:=regexp_match(NEW.image,'^https://images[.]openfoodfacts[.]org/images/products/([0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5}|[0-9]{8})/front(?:_[a-z]{2,3})?[.][0-9]{1,12}[.](?:100|200|400)[.]jpg$');
 IF m IS NULL OR NEW.image ~ '[.]0+[.](100|200|400)[.]jpg
 image_code:=replace(m[1],'/','');
 IF public.vv_barcode_key(NEW.code) IS NULL OR public.vv_barcode_key(image_code) IS DISTINCT FROM public.vv_barcode_key(NEW.code) OR ltrim(image_code,'0')<>ltrim(NEW.code,'0') THEN RETURN NEW; END IF;
 source_name:=CASE TG_TABLE_NAME WHEN 'vv_bulk_off' THEN 'OFF' WHEN 'vv_bulk_usda' THEN 'USDA' ELSE NULL END;
 IF source_name IS NULL THEN RETURN NEW; END IF;
 INSERT INTO public.vv_bulk_image_attribution(source,code,country,photo_url,photo_source,photo_license,preview_run_id,url_reconciled_at)
 VALUES(source_name,NEW.code,NEW.country,NEW.image,'https://world.openfoodfacts.org/product/'||image_code,'CC BY-SA (Open Food Facts contributors)',NULL,now())
 ON CONFLICT(source,code,country) DO NOTHING;
 RETURN NEW;
END
$function$
 THEN RETURN NEW; END IF;
 image_code:=replace(m[1],'/','');
 IF public.vv_barcode_key(NEW.code) IS NULL OR public.vv_barcode_key(image_code) IS DISTINCT FROM public.vv_barcode_key(NEW.code) OR ltrim(image_code,'0')<>ltrim(NEW.code,'0') THEN RETURN NEW; END IF;
 source_name:=CASE TG_TABLE_NAME WHEN 'vv_bulk_off' THEN 'OFF' WHEN 'vv_bulk_usda' THEN 'USDA' ELSE NULL END;
 IF source_name IS NULL THEN RETURN NEW; END IF;
 INSERT INTO public.vv_bulk_image_attribution(source,code,country,photo_url,photo_source,photo_license,preview_run_id,url_reconciled_at)
 VALUES(source_name,NEW.code,NEW.country,NEW.image,'https://world.openfoodfacts.org/product/'||image_code,'CC BY-SA (Open Food Facts contributors)',NULL,now())
 ON CONFLICT(source,code,country) DO NOTHING;
 RETURN NEW;
END
$function$; 
COMMIT;
-- Verify exact deployed definition, existing trigger attachments and denied public EXECUTE.
