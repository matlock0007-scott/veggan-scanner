-- Verified Vegan finding 42: validate the actual storage object, not just its URL.
CREATE FUNCTION public.vv_photo_object_exists(url text, barcode text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
AS $$
 SELECT public.vv_photo_matches(url,barcode)
 AND EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='product-images' AND o.name=pg_catalog.regexp_replace(url,'^.*/',''))
$$;
REVOKE ALL ON FUNCTION public.vv_photo_object_exists(text,text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.vv_review_contribution_v2(p_id bigint, p_approve boolean, p_confirmed_name text, p_confirmed_brand text, p_confirmed_ingredients text, p_confirmed_status text, p_confirmed_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 uid uuid := auth.uid(); c public.vv_contributions%ROWTYPE; current_product public.products%ROWTYPE;
 matching_count integer; n text := nullif(btrim(left(p_confirmed_name,300)),''); b text := nullif(btrim(left(p_confirmed_brand,200)),'');
 ing text := nullif(btrim(left(p_confirmed_ingredients,10000)),''); result_status text; reason text; img text;
BEGIN
 IF uid IS NULL OR NOT EXISTS (SELECT 1 FROM public.vv_admins a WHERE a.user_id=uid) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF p_approve IS NULL THEN RAISE EXCEPTION 'Explicit approval decision required'; END IF;
 SELECT * INTO c FROM public.vv_contributions WHERE id=p_id AND status='pending' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Submission unavailable or already reviewed'; END IF;
 IF c.user_id=uid THEN RAISE EXCEPTION 'Cannot review own contribution'; END IF;
 IF p_approve THEN
   IF n IS NULL OR b IS NULL OR public.vv_barcode_key(c.barcode) IS NULL THEN RAISE EXCEPTION 'Valid confirmed identity required'; END IF;
   IF ing IS NOT NULL AND (p_confirmed_status IS NULL OR p_confirmed_status NOT IN ('Vegan','Not Vegan','Needs Verification')) THEN RAISE EXCEPTION 'Confirmed ingredient decision required'; END IF;
   IF c.contribution_type <> 'product_photo' AND nullif(btrim(c.proposed_ingredients),'') IS NOT NULL AND ing IS NULL THEN RAISE EXCEPTION 'Independently verified ingredients required'; END IF;
   IF c.contribution_type='product_photo' AND (c.image_url IS NULL OR NOT public.vv_photo_object_exists(c.image_url,c.barcode)) THEN RAISE EXCEPTION 'Invalid replacement photo'; END IF;
   LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE;
   SELECT count(*) INTO matching_count FROM public.products WHERE public.vv_barcode_key(barcode)=public.vv_barcode_key(c.barcode);
   IF matching_count>1 THEN RAISE EXCEPTION 'Multiple matching products; resolve identity conflict first'; END IF;
   IF matching_count=1 THEN SELECT * INTO current_product FROM public.products WHERE public.vv_barcode_key(barcode)=public.vv_barcode_key(c.barcode); END IF;
   result_status := CASE WHEN ing IS NOT NULL THEN p_confirmed_status WHEN matching_count=1 THEN coalesce(current_product.vegan_status,'Needs Verification') ELSE 'Needs Verification' END;
   reason := CASE WHEN ing IS NOT NULL THEN left(p_confirmed_reason,4000) WHEN matching_count=1 THEN current_product.vegan_reason ELSE 'Ingredients not independently verified' END;
   img := CASE WHEN c.contribution_type='product_photo' THEN c.image_url WHEN matching_count=0 AND public.vv_photo_object_exists(c.image_url,c.barcode) THEN c.image_url ELSE current_product.image_url END;
   IF matching_count=0 THEN
     INSERT INTO public.products(barcode,product_name,brand,ingredients,vegan_status,vegan_reason,image_url)
     VALUES(c.barcode,n,b,ing,result_status,reason,img);
   ELSE
     UPDATE public.products SET product_name=n,brand=b,ingredients=coalesce(ing,current_product.ingredients),vegan_status=result_status,vegan_reason=reason,image_url=img,updated_at=now() WHERE id=current_product.id;
   END IF;
 END IF;
 UPDATE public.vv_contributions SET status=CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,reviewed_at=now(),reviewed_by=uid WHERE id=p_id;
END $function$;

CREATE OR REPLACE FUNCTION public.vv_review_public_correction_v2(p_id uuid, p_approve boolean, p_confirmed_name text, p_confirmed_brand text, p_confirmed_ingredients text, p_confirmed_status text, p_confirmed_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 uid uuid:=auth.uid(); c public.vv_public_corrections%ROWTYPE; prior public.products%ROWTYPE; matches integer; key text; k text;
 n text:=nullif(btrim(left(p_confirmed_name,300)),''); b text:=nullif(btrim(left(p_confirmed_brand,250)),'');
 ing text:=nullif(btrim(left(p_confirmed_ingredients,10000)),''); result_status text; reason text; img text; photo boolean;
BEGIN
 IF uid IS NULL OR NOT EXISTS(SELECT 1 FROM public.vv_admins a WHERE a.user_id=uid) THEN RAISE EXCEPTION 'Administrator required'; END IF;
 IF p_approve IS NULL THEN RAISE EXCEPTION 'Explicit decision required'; END IF;
 SELECT * INTO c FROM public.vv_public_corrections WHERE id=p_id AND status='pending' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pending correction not found'; END IF;
 IF p_approve THEN
  key:=public.vv_barcode_key(c.barcode);
  IF key IS NULL OR n IS NULL OR b IS NULL THEN RAISE EXCEPTION 'Valid confirmed product identity required'; END IF;
  k:=lower(btrim(split_part(split_part(coalesce(c.description,''),' | ',1),': ',2)));
  photo:=c.contribution_type='product_photo' OR k='photo';
  IF (c.contribution_type='ingredients' OR k IN ('ingredients','status')) AND ing IS NULL THEN RAISE EXCEPTION 'Independently verified complete ingredients required'; END IF;
  IF ing IS NOT NULL AND (p_confirmed_status IS NULL OR p_confirmed_status NOT IN ('Vegan','Not Vegan','Needs Verification')) THEN RAISE EXCEPTION 'Invalid confirmed status'; END IF;
  IF photo AND (c.image_url IS NULL OR NOT public.vv_photo_object_exists(c.image_url,c.barcode)) THEN RAISE EXCEPTION 'Valid replacement photo required'; END IF;
  LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE;
  SELECT count(*) INTO matches FROM public.products WHERE public.vv_barcode_key(barcode)=key;
  IF matches>1 THEN RAISE EXCEPTION 'Multiple matching products; resolve identity conflict first'; END IF;
  IF matches=1 THEN SELECT * INTO prior FROM public.products WHERE public.vv_barcode_key(barcode)=key; END IF;
  result_status:=CASE WHEN ing IS NOT NULL THEN p_confirmed_status WHEN matches=1 THEN coalesce(prior.vegan_status,'Needs Verification') ELSE 'Needs Verification' END;
  reason:=CASE WHEN ing IS NOT NULL THEN left(p_confirmed_reason,4000) WHEN matches=1 THEN prior.vegan_reason ELSE 'Ingredients not independently verified' END;
  img:=CASE WHEN photo THEN c.image_url ELSE prior.image_url END;
  IF matches=0 THEN INSERT INTO public.products(barcode,product_name,brand,ingredients,vegan_status,vegan_reason,image_url) VALUES(c.barcode,n,b,ing,result_status,reason,img);
  ELSE UPDATE public.products SET product_name=n,brand=b,ingredients=coalesce(ing,prior.ingredients),vegan_status=result_status,vegan_reason=reason,image_url=img,updated_at=now() WHERE id=prior.id; END IF;
 END IF;
 UPDATE public.vv_public_corrections SET status=CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END WHERE id=p_id;
END $function$;

CREATE OR REPLACE FUNCTION public.vv_submit_contribution_v2(p_barcode text, p_type text, p_description text, p_image_url text, p_ingredients text, p_product_name text, p_brand text)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  uid uuid := auth.uid(); existing_id bigint; award integer; key text;
  d text := left(p_description,2000); img text := left(p_image_url,2000); ing text := left(p_ingredients,10000);
  n text := nullif(btrim(left(p_product_name,300)),''); b text := nullif(btrim(left(p_brand,200)),'');
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to contribute'; END IF;
  IF public.vv_barcode_key(p_barcode) IS NULL THEN RAISE EXCEPTION 'Invalid barcode'; END IF;
  IF img IS NOT NULL AND NOT public.vv_photo_object_exists(img,p_barcode) THEN RAISE EXCEPTION 'Invalid image source'; END IF;
  award := CASE p_type WHEN 'product_photo' THEN 10 WHEN 'ingredients' THEN 15 WHEN 'correction' THEN 20 WHEN 'major_correction' THEN 50 ELSE NULL END;
  IF award IS NULL THEN RAISE EXCEPTION 'Invalid contribution type'; END IF;
  IF p_type='product_photo' AND img IS NULL THEN RAISE EXCEPTION 'Photo required'; END IF;
  key := public.vv_barcode_key(p_barcode);
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('vv_contribution:'||uid::text||':'||key,0));
  SELECT c.id INTO existing_id FROM public.vv_contributions c
    WHERE c.user_id=uid AND public.vv_barcode_key(c.barcode)=key AND c.contribution_type=p_type AND c.status='pending'
      AND c.description IS NOT DISTINCT FROM d AND c.image_url IS NOT DISTINCT FROM img
      AND c.proposed_product_name IS NOT DISTINCT FROM n AND c.proposed_brand IS NOT DISTINCT FROM b
      AND lower(regexp_replace(btrim(coalesce(c.proposed_ingredients,'')),'[[:space:]]+',' ','g')) =
          lower(regexp_replace(btrim(coalesce(ing,'')),'[[:space:]]+',' ','g'))
    ORDER BY c.id LIMIT 1;
  IF existing_id IS NOT NULL THEN RETURN existing_id; END IF;
  INSERT INTO public.vv_contributions(user_id,barcode,contribution_type,description,image_url,proposed_ingredients,proposed_product_name,proposed_brand,points,status)
    VALUES(uid,p_barcode,p_type,d,img,ing,n,b,award,'pending') RETURNING id INTO existing_id;
  RETURN existing_id;
END $function$;

CREATE OR REPLACE FUNCTION public.vv_submit_public_correction(p_barcode text, p_type text, p_description text, p_image_url text, p_ingredients text, p_product_name text, p_brand text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE new_id uuid; current_product record; d text := left(p_description,500); no_explanation boolean; kind text; suggested text;
BEGIN
 IF public.vv_barcode_key(p_barcode) IS NULL THEN RAISE EXCEPTION 'Invalid barcode'; END IF;
 IF p_type IS NULL OR p_type NOT IN ('product_photo','correction','ingredients') THEN RAISE EXCEPTION 'Invalid correction type'; END IF;
 IF length(coalesce(p_ingredients,''))>3500 OR length(coalesce(p_product_name,''))>250 OR length(coalesce(p_brand,''))>250 THEN RAISE EXCEPTION 'Input too long'; END IF;
 IF p_image_url IS NOT NULL AND NOT public.vv_photo_object_exists(p_image_url,p_barcode) THEN RAISE EXCEPTION 'Invalid image URL'; END IF;
 IF p_type='product_photo' AND p_image_url IS NULL THEN RAISE EXCEPTION 'Photo required'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('vv_public_correction:' || public.vv_barcode_key(p_barcode),0));
 SELECT id INTO new_id FROM public.vv_public_corrections c
 WHERE public.vv_barcode_key(c.barcode)=public.vv_barcode_key(p_barcode) AND c.contribution_type=p_type AND c.status='pending'
 AND c.description IS NOT DISTINCT FROM d AND c.image_url IS NOT DISTINCT FROM p_image_url
 AND lower(regexp_replace(btrim(coalesce(c.ingredients,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(coalesce(p_ingredients,'')), '\s+', ' ', 'g'))
 AND lower(regexp_replace(btrim(coalesce(c.product_name,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(coalesce(p_product_name,'')), '\s+', ' ', 'g'))
 AND lower(regexp_replace(btrim(coalesce(c.brand,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(coalesce(p_brand,'')), '\s+', ' ', 'g'))
 LIMIT 1;
 IF new_id IS NOT NULL THEN RAISE EXCEPTION 'This identical correction is already awaiting administrator review.'; END IF;
 kind := split_part(split_part(coalesce(d,''),' | ',1),': ',2);
 suggested := split_part(split_part(coalesce(d,''),' | ',2),': ',2);
 no_explanation := split_part(coalesce(d,''),' | ',3)='Explanation: No additional explanation provided.';
 IF p_image_url IS NULL AND no_explanation AND kind IN ('ingredients','identity','status') THEN
 SELECT product_name,brand,ingredients,vegan_status INTO current_product FROM public.products WHERE public.vv_barcode_key(barcode)=public.vv_barcode_key(p_barcode) ORDER BY updated_at DESC NULLS LAST,created_at DESC NULLS LAST LIMIT 1;
 IF FOUND AND lower(regexp_replace(btrim(coalesce(current_product.product_name,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(coalesce(p_product_name,'')), '\s+', ' ', 'g'))
 AND lower(regexp_replace(btrim(coalesce(current_product.brand,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(coalesce(p_brand,'')), '\s+', ' ', 'g'))
 AND (kind='identity' OR (nullif(btrim(coalesce(p_ingredients,'')),'') IS NOT NULL AND lower(regexp_replace(btrim(coalesce(current_product.ingredients,'')), '\s+', ' ', 'g'))=lower(regexp_replace(btrim(p_ingredients), '\s+', ' ', 'g'))))
 AND (kind<>'status' OR lower(btrim(coalesce(current_product.vegan_status,'')))=lower(btrim(suggested)))
 THEN RAISE EXCEPTION 'No product information has changed. Edit the information or provide new evidence before submitting.'; END IF;
 END IF;
 INSERT INTO public.vv_public_corrections(barcode,contribution_type,description,image_url,ingredients,product_name,brand)
 VALUES(p_barcode,p_type,d,p_image_url,p_ingredients,p_product_name,p_brand) RETURNING id INTO new_id;
 RETURN new_id;
END $function$;

CREATE OR REPLACE FUNCTION public.vv_sync_approved_photo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  changed_count integer;
  normalized_barcode text;
BEGIN
  -- Only process newly approved product photos.
  IF NEW.status IS DISTINCT FROM 'approved'
     OR NEW.contribution_type IS DISTINCT FROM 'product_photo'
     OR (
       TG_OP = 'UPDATE'
       AND OLD.status IS NOT DISTINCT FROM NEW.status
       AND OLD.image_url IS NOT DISTINCT FROM NEW.image_url
     )
  THEN
    RETURN NEW;
  END IF;

  IF NEW.image_url IS NULL
     OR NOT public.vv_photo_object_exists(NEW.image_url,NEW.barcode)
  THEN
    RAISE EXCEPTION
      'Approved product photo has no matching storage object';
  END IF;

  normalized_barcode := public.vv_barcode_key(NEW.barcode);
 IF normalized_barcode IS NULL THEN RAISE EXCEPTION 'Invalid product barcode'; END IF;
 UPDATE public.products SET image_url=NEW.image_url WHERE public.vv_barcode_key(barcode)=normalized_barcode;
 GET DIAGNOSTICS changed_count = ROW_COUNT;
 IF changed_count<>1 THEN RAISE EXCEPTION 'Expected exactly one matching product, got %',changed_count; END IF;
 RETURN NEW;
END;
$function$;
