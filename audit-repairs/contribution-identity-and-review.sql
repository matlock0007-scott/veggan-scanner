-- Review-only SQL. Apply in a test project before production. No data deletion.
BEGIN;
ALTER TABLE public.vv_contributions ADD COLUMN IF NOT EXISTS proposed_product_name text;
ALTER TABLE public.vv_contributions ADD COLUMN IF NOT EXISTS proposed_brand text;
CREATE OR REPLACE FUNCTION public.vv_submit_contribution_v2(
  p_barcode text,p_type text,p_description text,p_image_url text,p_ingredients text,p_product_name text,p_brand text
) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  uid uuid := auth.uid(); existing_id bigint; award integer; key text;
  d text := left(p_description,2000); img text := left(p_image_url,2000); ing text := left(p_ingredients,10000);
  n text := nullif(btrim(left(p_product_name,300)),''); b text := nullif(btrim(left(p_brand,200)),'');
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to contribute'; END IF;
  IF p_barcode IS NULL OR p_barcode !~ '^[0-9]{8,14}$' THEN RAISE EXCEPTION 'Invalid barcode'; END IF;
  IF img IS NOT NULL AND img NOT LIKE 'https://bluaqqfcsjudoiaxkbjn.supabase.co/storage/v1/object/public/product-images/%' THEN RAISE EXCEPTION 'Invalid image source'; END IF;
  award := CASE p_type WHEN 'product_photo' THEN 10 WHEN 'ingredients' THEN 15 WHEN 'correction' THEN 20 WHEN 'major_correction' THEN 50 ELSE NULL END;
  IF award IS NULL THEN RAISE EXCEPTION 'Invalid contribution type'; END IF;
  IF p_type='product_photo' AND img IS NULL THEN RAISE EXCEPTION 'Photo required'; END IF;
  key := lpad(p_barcode,14,'0');
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('vv_contribution:'||uid::text||':'||key,0));
  SELECT c.id INTO existing_id FROM public.vv_contributions c
    WHERE c.user_id=uid AND lpad(c.barcode,14,'0')=key AND c.contribution_type=p_type AND c.status='pending'
      AND c.description IS NOT DISTINCT FROM d AND c.image_url IS NOT DISTINCT FROM img
      AND c.proposed_product_name IS NOT DISTINCT FROM n AND c.proposed_brand IS NOT DISTINCT FROM b
      AND lower(regexp_replace(btrim(coalesce(c.proposed_ingredients,'')),'[[:space:]]+',' ','g')) =
          lower(regexp_replace(btrim(coalesce(ing,'')),'[[:space:]]+',' ','g'))
    ORDER BY c.id LIMIT 1;
  IF existing_id IS NOT NULL THEN RETURN existing_id; END IF;
  INSERT INTO public.vv_contributions(user_id,barcode,contribution_type,description,image_url,proposed_ingredients,proposed_product_name,proposed_brand,points,status)
    VALUES(uid,p_barcode,p_type,d,img,ing,n,b,award,'pending') RETURNING id INTO existing_id;
  RETURN existing_id;
END $$;
REVOKE ALL ON FUNCTION public.vv_submit_contribution_v2(text,text,text,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.vv_submit_contribution_v2(text,text,text,text,text,text,text) TO authenticated;

-- The product write and rewards approval are atomic; reject leaves the catalog untouched.
CREATE OR REPLACE FUNCTION public.vv_review_contribution_v2(
 p_id bigint,p_approve boolean,p_confirmed_name text,p_confirmed_brand text,p_confirmed_ingredients text,p_confirmed_status text,p_confirmed_reason text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
   IF n IS NULL OR b IS NULL OR c.barcode !~ '^[0-9]{8,14}$' THEN RAISE EXCEPTION 'Valid confirmed identity required'; END IF;
   IF ing IS NOT NULL AND (p_confirmed_status IS NULL OR p_confirmed_status NOT IN ('Vegan','Not Vegan','Needs Verification')) THEN RAISE EXCEPTION 'Confirmed ingredient decision required'; END IF;
   IF c.contribution_type <> 'product_photo' AND nullif(btrim(c.proposed_ingredients),'') IS NOT NULL AND ing IS NULL THEN RAISE EXCEPTION 'Independently verified ingredients required'; END IF;
   IF c.contribution_type='product_photo' AND (c.image_url IS NULL OR c.image_url NOT LIKE 'https://bluaqqfcsjudoiaxkbjn.supabase.co/storage/v1/object/public/product-images/%') THEN RAISE EXCEPTION 'Invalid replacement photo'; END IF;
   LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE;
   SELECT count(*) INTO matching_count FROM public.products WHERE barcode ~ '^[0-9]{8,14}$' AND lpad(barcode,14,'0')=lpad(c.barcode,14,'0');
   IF matching_count>1 THEN RAISE EXCEPTION 'Multiple matching products; resolve identity conflict first'; END IF;
   IF matching_count=1 THEN SELECT * INTO current_product FROM public.products WHERE barcode ~ '^[0-9]{8,14}$' AND lpad(barcode,14,'0')=lpad(c.barcode,14,'0'); END IF;
   result_status := CASE WHEN ing IS NOT NULL THEN p_confirmed_status WHEN matching_count=1 THEN coalesce(current_product.vegan_status,'Needs Verification') ELSE 'Needs Verification' END;
   reason := CASE WHEN ing IS NOT NULL THEN left(p_confirmed_reason,4000) WHEN matching_count=1 THEN current_product.vegan_reason ELSE 'Ingredients not independently verified' END;
   img := CASE WHEN c.contribution_type='product_photo' THEN c.image_url WHEN matching_count=0 AND c.image_url LIKE 'https://bluaqqfcsjudoiaxkbjn.supabase.co/storage/v1/object/public/product-images/%' THEN c.image_url ELSE current_product.image_url END;
   IF matching_count=0 THEN
     INSERT INTO public.products(barcode,product_name,brand,ingredients,vegan_status,vegan_reason,image_url)
     VALUES(c.barcode,n,b,ing,result_status,reason,img);
   ELSE
     UPDATE public.products SET product_name=n,brand=b,ingredients=coalesce(ing,current_product.ingredients),vegan_status=result_status,vegan_reason=reason,image_url=img,updated_at=now() WHERE id=current_product.id;
   END IF;
 END IF;
 UPDATE public.vv_contributions SET status=CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,reviewed_at=now(),reviewed_by=uid WHERE id=p_id;
END $$;
REVOKE ALL ON FUNCTION public.vv_review_contribution_v2(bigint,boolean,text,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.vv_review_contribution_v2(bigint,boolean,text,text,text,text,text) TO authenticated;
COMMIT;
