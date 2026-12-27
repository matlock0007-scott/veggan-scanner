-- One image-search reservation per exact GTIN, sharing the existing 2500/100
-- free-trial request budget with text search. Review queue contains URLs only.
BEGIN;
SET LOCAL lock_timeout='4s';
CREATE TABLE public.vv_serper_photo_attempts (
 code text PRIMARY KEY CHECK (code ~ '^[0-9]{14}$'),
 reserved_at timestamptz NOT NULL DEFAULT now(),
 outcome text NOT NULL DEFAULT 'reserved' CHECK (outcome IN ('reserved','candidates_unreviewed','no_matching_candidates','credential_rejected','rate_limited','unavailable','photo_saved','photo_already_saved','photo_write_held')),
 urls text[] NOT NULL DEFAULT '{}' CHECK (cardinality(urls)<=5),
 image_urls text[] NOT NULL DEFAULT '{}' CHECK (cardinality(image_urls)<=5 AND cardinality(image_urls)=cardinality(urls))
);
ALTER TABLE public.vv_serper_photo_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_serper_photo_attempts FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.vv_serper_photo_attempts TO service_role;

CREATE FUNCTION public.vv_serper_photo_context_v1(p_code text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE k text:=public.vv_barcode_key(p_code); codes text[]; ids jsonb;
BEGIN
 IF k IS NULL OR k<>p_code THEN RETURN jsonb_build_object('status','invalid_gtin'); END IF;
 SELECT array_agg(substr(k,15-n)) INTO codes FROM unnest(ARRAY[8,12,13,14]) n WHERE lpad(substr(k,15-n),14,'0')=k;
 IF EXISTS (SELECT 1 FROM public.vv_live_open_evidence WHERE code=k AND conflict)
 OR EXISTS (SELECT 1 FROM public.vv_live_usda_evidence WHERE code=k AND conflict) THEN RETURN jsonb_build_object('status','identity_conflict'); END IF;
 IF EXISTS (SELECT 1 FROM public.products WHERE public.vv_barcode_key(barcode)=k AND nullif(btrim(image_url),'') IS NOT NULL)
 OR EXISTS (SELECT 1 FROM public.vv_bulk_off WHERE code=ANY(codes) AND nullif(btrim(image),'') IS NOT NULL)
 OR EXISTS (SELECT 1 FROM public.vv_bulk_usda WHERE code=ANY(codes) AND nullif(btrim(image),'') IS NOT NULL)
 OR EXISTS (SELECT 1 FROM public.vv_catalog_identity_photo WHERE code=k AND nullif(btrim(photo_url),'') IS NOT NULL)
 OR EXISTS (SELECT 1 FROM public.vv_live_open_evidence WHERE code=k AND nullif(btrim(photo_url),'') IS NOT NULL)
 THEN RETURN jsonb_build_object('status','photo_exists'); END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) INTO ids FROM (
  SELECT DISTINCT btrim(name) AS name,btrim(brand) AS brand,coalesce(product_type,'unknown') AS product_type FROM (
   SELECT product_name AS name,brand,'unknown'::text AS product_type FROM public.products WHERE public.vv_barcode_key(barcode)=k
   UNION ALL SELECT name,brand,product_type FROM public.vv_bulk_off WHERE code=ANY(codes)
   UNION ALL SELECT name,brand,product_type FROM public.vv_bulk_usda WHERE code=ANY(codes)
   UNION ALL SELECT name,brand,product_type FROM public.vv_catalog_identity WHERE code=k
   UNION ALL SELECT name,brand,product_type FROM public.vv_live_open_evidence WHERE code=k
   UNION ALL SELECT name,brand,'food'::text FROM public.vv_live_usda_evidence WHERE code=k
  ) i WHERE length(btrim(name)) BETWEEN 3 AND 300 AND length(btrim(brand)) BETWEEN 2 AND 200
  AND lower(btrim(name)) !~ '^(unknown|product|not available|n/?a|none|undefined)$'
  AND lower(btrim(brand)) !~ '^(unknown|unbranded|not available|n/?a|none|undefined)$'
  LIMIT 21
 ) q;
 IF jsonb_array_length(ids)=0 THEN RETURN jsonb_build_object('status','identity_required'); END IF;
 IF jsonb_array_length(ids)>20 THEN RETURN jsonb_build_object('status','identity_conflict'); END IF;
 RETURN jsonb_build_object('status','eligible','identities',ids);
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_serper_photo_context_v1(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_serper_photo_context_v1(text) TO service_role;

-- Both reservations MUST use the same transaction lock and combined counts.
CREATE FUNCTION public.vv_serper_trial_capacity_v2() RETURNS text
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE total integer; today_count integer; held boolean;
BEGIN
 SELECT count(*),count(*) FILTER(WHERE reserved_at >= date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'),
 coalesce(bool_or(reserved_at>=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AND outcome IN ('credential_rejected','rate_limited')),false)
 INTO total,today_count,held FROM (
 SELECT reserved_at,outcome FROM public.vv_serper_trial_attempts
 UNION ALL SELECT reserved_at,outcome FROM public.vv_serper_photo_attempts
 ) attempts;
 IF total>=2500 OR today_count>=100 THEN RETURN 'trial_limit'; END IF;
 IF held THEN RETURN 'provider_hold'; END IF;
 RETURN 'available';
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_serper_trial_capacity_v2() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_serper_trial_capacity_v2() TO service_role;

CREATE OR REPLACE FUNCTION public.vv_reserve_serper_trial_v1(p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE k text:=public.vv_barcode_key(p_code); previous public.vv_serper_trial_attempts%ROWTYPE; capacity text;
BEGIN
 IF k IS NULL OR k<>p_code THEN RETURN jsonb_build_object('status','invalid_gtin'); END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(794562120);
 SELECT * INTO previous FROM public.vv_serper_trial_attempts WHERE code=k;
 IF FOUND THEN RETURN jsonb_build_object('status','already_attempted','urls',previous.urls); END IF;
 IF EXISTS (SELECT 1 FROM public.vv_live_open_evidence WHERE code=k AND NOT conflict AND screen_status IN ('Vegan','Not Vegan') AND ingredients_text IS NOT NULL AND label_observed_at>now()-interval '30 days')
 OR EXISTS (SELECT 1 FROM public.vv_live_usda_evidence WHERE code=k AND NOT conflict AND screen_status IN ('Vegan','Not Vegan') AND ingredients_text IS NOT NULL AND label_observed_at>now()-interval '30 days')
 THEN RETURN jsonb_build_object('status','not_needed'); END IF;
 capacity:=public.vv_serper_trial_capacity_v2();
 IF capacity<>'available' THEN RETURN jsonb_build_object('status',capacity); END IF;
 INSERT INTO public.vv_serper_trial_attempts(code) VALUES(k);
 RETURN jsonb_build_object('status','reserved');
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_reserve_serper_trial_v1(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_reserve_serper_trial_v1(text) TO service_role;

CREATE FUNCTION public.vv_reserve_serper_photo_v1(p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE k text:=public.vv_barcode_key(p_code); context jsonb; capacity text;
BEGIN
 IF k IS NULL OR k<>p_code THEN RETURN jsonb_build_object('status','invalid_gtin'); END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(794562120);
 context:=public.vv_serper_photo_context_v1(k);
 IF context->>'status'<>'eligible' THEN RETURN context; END IF;
 IF EXISTS (SELECT 1 FROM public.vv_serper_photo_attempts WHERE code=k) THEN RETURN jsonb_build_object('status','already_attempted'); END IF;
 capacity:=public.vv_serper_trial_capacity_v2();
 IF capacity<>'available' THEN RETURN jsonb_build_object('status',capacity); END IF;
 INSERT INTO public.vv_serper_photo_attempts(code) VALUES(k);
 RETURN jsonb_build_object('status','reserved','identities',context->'identities');
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_reserve_serper_photo_v1(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_reserve_serper_photo_v1(text) TO service_role;

CREATE FUNCTION public.vv_finish_serper_photo_v1(p_code text,p_outcome text,p_urls text[],p_image_urls text[]) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_outcome NOT IN ('candidates_unreviewed','no_matching_candidates','credential_rejected','rate_limited','unavailable','photo_saved','photo_already_saved','photo_write_held')
 OR p_urls IS NULL OR p_image_urls IS NULL OR cardinality(p_urls)>5 OR cardinality(p_urls)<>cardinality(p_image_urls)
 OR EXISTS(SELECT 1 FROM unnest(p_urls||p_image_urls) u WHERE u IS NULL OR length(u)>2000 OR u !~ '^https://' OR u ~ '[[:cntrl:]<>]') THEN RETURN false; END IF;
 UPDATE public.vv_serper_photo_attempts SET outcome=p_outcome,urls=p_urls,image_urls=p_image_urls WHERE code=p_code AND outcome='reserved';
 RETURN FOUND;
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_finish_serper_photo_v1(text,text,text[],text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_finish_serper_photo_v1(text,text,text[],text[]) TO service_role;
COMMIT;
