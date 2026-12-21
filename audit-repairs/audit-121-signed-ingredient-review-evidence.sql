-- Audit #121 proposed narrow signed-user ingredient review evidence guard, not deployed.
-- Existing public correction review already requires ingredients for ingredient corrections.
-- Old signed review accepted ingredients type with missing proposed and confirmed ingredients.
-- Seven read-only PostgreSQL predicate fixtures passed; no existing ingredient contribution affected.
-- Preserve administrator check, own-review prohibition, locks, photo checks,
-- existing status/decision and reward amounts, all function privileges, and existing approved data.
-- Only execute following explicit applicable production authorization and safe idle window.
BEGIN;
SET LOCAL lock_timeout='4s';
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
   IF (c.contribution_type = 'ingredients' OR (c.contribution_type <> 'product_photo' AND nullif(btrim(c.proposed_ingredients),'') IS NOT NULL)) AND ing IS NULL THEN RAISE EXCEPTION 'Independently verified ingredients required'; END IF;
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
COMMIT;
-- Verify authorization checks and grants, then roll-back-only integration fixtures for valid/invalid approvals.
