CREATE OR REPLACE FUNCTION public.vv_barcode_key(raw text) RETURNS text
LANGUAGE plpgsql IMMUTABLE STRICT SET search_path='' AS $$
DECLARE x text:=raw; f text; k text; v text; s integer:=0; i integer;
BEGIN
 IF x !~ '^([0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$' OR x ~ '^0+$' THEN RETURN NULL; END IF;
 v:=lpad(x,14,'0');
 FOR i IN 1..14 LOOP s:=s+substr(v,i,1)::int*CASE WHEN i%2=1 THEN 3 ELSE 1 END; END LOOP;
 IF s%10=0 THEN RETURN v; END IF;
 IF length(x)<>8 OR left(x,1) NOT IN ('0','1') THEN RETURN NULL; END IF;
 f:=substr(x,7,1); k:=right(x,1);
 x:=CASE WHEN f IN ('0','1','2') THEN left(x,3)||f||'0000'||substr(x,4,3)||k
 WHEN f='3' THEN left(x,4)||'00000'||substr(x,5,2)||k
 WHEN f='4' THEN left(x,5)||'00000'||substr(x,6,1)||k
 ELSE left(x,6)||'0000'||f||k END;
 v:=lpad(x,14,'0'); s:=0;
 FOR i IN 1..14 LOOP s:=s+substr(v,i,1)::int*CASE WHEN i%2=1 THEN 3 ELSE 1 END; END LOOP;
 RETURN CASE WHEN s%10=0 THEN v ELSE NULL END;
END $$;
DO $$ BEGIN
 IF public.vv_barcode_key('00189819') IS DISTINCT FROM public.vv_barcode_key('001100008989')
 OR public.vv_barcode_key('00189819') IS NULL
 OR public.vv_barcode_key('37048201') IS NOT NULL OR public.vv_barcode_key('0230000156530') IS NOT NULL
 OR public.vv_barcode_key('860003055069') IS DISTINCT FROM public.vv_barcode_key('0860003055069') THEN
 RAISE EXCEPTION 'Barcode validation fixture failed'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.vv_photo_matches(url text, barcode text) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT coalesce(url ~ '^https://bluaqqfcsjudoiaxkbjn[.]supabase[.]co/storage/v1/object/public/product-images/[0-9]{8,14}-[0-9]+-[a-z0-9]+[.]jpg$' AND public.vv_barcode_key(split_part(regexp_replace(url,'^.*/',''),'-',1))=public.vv_barcode_key(barcode),false)
$$;
CREATE OR REPLACE FUNCTION public.vv_require_valid_barcode() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW.barcode IS NOT DISTINCT FROM OLD.barcode THEN RETURN NEW; END IF;
 IF public.vv_barcode_key(NEW.barcode) IS NULL THEN RAISE EXCEPTION 'Invalid barcode check digit or format'; END IF;
 RETURN NEW;
END $$;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['products','vv_product_catalog','vv_contributions','vv_public_corrections'] LOOP
 EXECUTE format('CREATE OR REPLACE TRIGGER vv_valid_barcode_write BEFORE INSERT OR UPDATE OF barcode ON public.%I FOR EACH ROW EXECUTE FUNCTION public.vv_require_valid_barcode()',t);
 END LOOP;
END $$;
-- Historical bad barcodes remain private and unchanged for manual identity reconciliation.
CREATE TABLE IF NOT EXISTS public.vv_invalid_barcode_review (
 barcode text PRIMARY KEY, source_table text NOT NULL, detected_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.vv_invalid_barcode_review ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_invalid_barcode_review FROM PUBLIC,anon,authenticated;
INSERT INTO public.vv_invalid_barcode_review(barcode,source_table)
SELECT barcode,'vv_product_catalog' FROM public.vv_product_catalog WHERE public.vv_barcode_key(barcode) IS NULL ON CONFLICT DO NOTHING;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON public.product_tests,public.products,public.vv_bulk_image_attribution,public.vv_monitored_brands,public.vv_product_catalog,public.vv_profiles,public.vv_sync_requests FROM PUBLIC,anon,authenticated;
REVOKE ALL ON public.product_tests FROM PUBLIC,anon,authenticated;
ALTER POLICY "VV authenticated product photo uploads" ON storage.objects WITH CHECK (bucket_id='product-images' AND name ~ '^[0-9]{8,14}-[0-9]+-[a-z0-9]+[.]jpg$' AND public.vv_barcode_key(split_part(name,'-',1)) IS NOT NULL);
ALTER POLICY "Public may upload new product pictures" ON storage.objects WITH CHECK (bucket_id='product-images' AND name ~ '^[0-9]{8,14}-[0-9]+-[a-z0-9]+[.]jpg$' AND public.vv_barcode_key(split_part(name,'-',1)) IS NOT NULL);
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
 IF p_image_url IS NOT NULL AND NOT public.vv_photo_matches(p_image_url,p_barcode) THEN RAISE EXCEPTION 'Invalid image URL'; END IF;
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
     OR NEW.image_url NOT LIKE 'https://%'
  THEN
    RAISE EXCEPTION
      'Approved product photo has no valid HTTPS image URL';
  END IF;

  normalized_barcode := public.vv_barcode_key(NEW.barcode);
 IF normalized_barcode IS NULL THEN RAISE EXCEPTION 'Invalid product barcode'; END IF;
 UPDATE public.products SET image_url=NEW.image_url WHERE public.vv_barcode_key(barcode)=normalized_barcode;
 GET DIAGNOSTICS changed_count = ROW_COUNT;
 IF changed_count<>1 THEN RAISE EXCEPTION 'Expected exactly one matching product, got %',changed_count; END IF;
 RETURN NEW;
END;
$function$;
CREATE OR REPLACE FUNCTION public.vv_catalog_lookup(codes text[]) RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_strip_nulls(jsonb_build_object('code',c.barcode,'product_name',c.product_name,'brands',c.brand,'review_status',c.review_status,'source',c.source,'source_url',c.source_url,
 'ingredients_text',CASE WHEN c.review_status='approved' THEN c.ingredients END,
 'image_url',CASE WHEN c.review_status='approved' THEN c.image_url END))
 FROM public.vv_product_catalog c
 WHERE public.vv_barcode_key(c.barcode) IS NOT NULL AND public.vv_barcode_key(c.barcode) IN
 (SELECT public.vv_barcode_key(x) FROM unnest(codes[1:20]) x)
 AND c.review_status IN ('pending','approved')
 AND (c.review_status='approved' OR (c.source='Open Food Facts' AND c.source_url ~ '^https://world\.openfoodfacts\.org/product/[0-9]{8,14}$' AND public.vv_barcode_key(regexp_replace(c.source_url,'^.*/',''))=public.vv_barcode_key(c.barcode)))
 AND nullif(btrim(c.product_name),'') IS NOT NULL AND nullif(btrim(c.brand),'') IS NOT NULL
 LIMIT 10
$$;
CREATE OR REPLACE FUNCTION public.vv_review_public_correction_v2(
 p_id uuid,p_approve boolean,p_confirmed_name text,p_confirmed_brand text,p_confirmed_ingredients text,p_confirmed_status text,p_confirmed_reason text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
  IF photo AND (c.image_url IS NULL OR NOT public.vv_photo_matches(c.image_url,c.barcode)) THEN RAISE EXCEPTION 'Valid replacement photo required'; END IF;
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
END $$;
REVOKE ALL ON FUNCTION public.vv_review_public_correction_v2(uuid,boolean,text,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.vv_review_public_correction_v2(uuid,boolean,text,text,text,text,text) TO authenticated;

