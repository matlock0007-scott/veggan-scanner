-- Apply existing submission-photo validation to new direct core product storage associations.
-- Retain unchanged legacy photos and external source links.
CREATE FUNCTION public.vv_validate_product_photo_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.image_url IS NOT DISTINCT FROM OLD.image_url AND public.vv_barcode_key(NEW.barcode) IS NOT DISTINCT FROM public.vv_barcode_key(OLD.barcode) THEN RETURN NEW; END IF;
 END IF;
 IF NEW.image_url LIKE 'https://bluaqqfcsjudoiaxkbjn.supabase.co/storage/v1/object/public/product-images/%'
 AND NOT public.vv_photo_object_exists(NEW.image_url,NEW.barcode)
 THEN RAISE EXCEPTION 'Product photo must exist and match the product barcode' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END
$$;
REVOKE EXECUTE ON FUNCTION public.vv_validate_product_photo_write() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER vv_validate_product_photo_write BEFORE INSERT OR UPDATE OF barcode,image_url ON public.products FOR EACH ROW EXECUTE FUNCTION public.vv_validate_product_photo_write();