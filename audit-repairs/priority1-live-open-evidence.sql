-- Exact barcode, source-isolated open evidence; no change to administrator-approved products.
SET LOCAL lock_timeout='4s';
CREATE TABLE public.vv_live_open_evidence (
 code text PRIMARY KEY CHECK (public.vv_barcode_key(code) IS NOT NULL AND public.vv_barcode_key(code)=code),
 name text NOT NULL CHECK (length(btrim(name)) BETWEEN 3 AND 300),
 brand text NOT NULL CHECK (length(btrim(brand)) BETWEEN 2 AND 200),
 product_type text NOT NULL CHECK (product_type IN ('food','beauty','product','petfood')),
 source_url text NOT NULL CHECK (
  source_url ~ ('^https://world[.]'||CASE product_type WHEN 'food' THEN 'openfoodfacts' WHEN 'beauty' THEN 'openbeautyfacts' WHEN 'product' THEN 'openproductsfacts' WHEN 'petfood' THEN 'openpetfoodfacts' END||'[.]org/product/[0-9]{8,14}$')
  AND lpad(regexp_replace(source_url,'^.*/',''),14,'0')=code
  AND public.vv_barcode_key(regexp_replace(source_url,'^.*/',''))=code
 ),
 ingredients_text text CHECK (ingredients_text IS NULL OR length(btrim(ingredients_text)) BETWEEN 1 AND 3500),
 label_language text CHECK(label_language IS NULL OR label_language ~ '^[a-z]{2,3}$'),
 label_observed_at timestamptz,
 source_modified_at timestamptz,
 allergens_tags text[] NOT NULL DEFAULT '{}' CHECK(cardinality(allergens_tags)<=50),
 traces_tags text[] NOT NULL DEFAULT '{}' CHECK(cardinality(traces_tags)<=50),
 analysis_tags text[] NOT NULL DEFAULT '{}' CHECK(cardinality(analysis_tags)<=50),
 photo_url text CHECK(photo_url IS NULL OR (
  product_type='food' AND photo_url ~ '^https://images[.]openfoodfacts[.]org/images/products/([0-9]{8}|[0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5})/front(_[a-z]{2,3})?[.][1-9][0-9]{0,11}[.](100|200|400)[.]jpg$'
  AND ltrim(replace(regexp_replace(split_part(photo_url,'/images/products/',2),'/front.*$',''),'/',''),'0')=ltrim(code,'0')
 )),
 photo_license text CHECK(photo_license IS NULL OR photo_license='CC BY-SA (Open Food Facts contributors)'),
 photo_observed_at timestamptz,
 screen_status text NOT NULL CHECK(screen_status IN ('Vegan','Not Vegan','Needs Verification')),
 screen_reasons text[] NOT NULL DEFAULT '{}' CHECK(cardinality(screen_reasons)<=30),
 screen_warnings text[] NOT NULL DEFAULT '{}' CHECK(cardinality(screen_warnings)<=30),
 screen_version text NOT NULL CHECK(screen_version ~ '^[a-f0-9]{16}$'),
 screened_at timestamptz NOT NULL DEFAULT now(),
 conflict boolean NOT NULL DEFAULT false,
 conflict_reason text,
 conflicting_label text CHECK(conflicting_label IS NULL OR length(conflicting_label)<=3500),
 conflict_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(ingredients_text IS NOT NULL OR photo_url IS NOT NULL),
 CHECK((photo_url IS NULL AND photo_license IS NULL AND photo_observed_at IS NULL) OR (photo_url IS NOT NULL AND photo_license IS NOT NULL AND photo_observed_at IS NOT NULL)),
 CHECK((ingredients_text IS NULL AND label_observed_at IS NULL AND label_language IS NULL AND screen_status='Needs Verification') OR (ingredients_text IS NOT NULL AND label_observed_at IS NOT NULL AND label_language IS NOT NULL)),
 CHECK(NOT conflict OR screen_status='Needs Verification')
);
ALTER TABLE public.vv_live_open_evidence ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_live_open_evidence FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_live_open_evidence TO anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.vv_live_open_evidence TO service_role;
CREATE POLICY vv_live_open_evidence_read ON public.vv_live_open_evidence FOR SELECT TO anon,authenticated USING (true);

CREATE TABLE public.vv_live_enrichment_budget (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 budget_day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
 used_today integer NOT NULL DEFAULT 0 CHECK(used_today BETWEEN 0 AND 1000),
 used_total integer NOT NULL DEFAULT 0 CHECK(used_total BETWEEN 0 AND 100000)
);
ALTER TABLE public.vv_live_enrichment_budget ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_live_enrichment_budget FROM PUBLIC,anon,authenticated;
GRANT SELECT,UPDATE ON public.vv_live_enrichment_budget TO service_role;
INSERT INTO public.vv_live_enrichment_budget(singleton) VALUES(true);

CREATE FUNCTION public.vv_save_live_open_evidence_v1(p jsonb) RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE
 k text:=p->>'code'; n text:=btrim(p->>'name'); b text:=btrim(p->>'brand'); t text:=p->>'product_type'; u text:=p->>'source_url';
 raw text:=nullif(btrim(p->>'ingredients_text'),''); lang text:=p->>'label_language'; pic text:=nullif(p->>'photo_url','');
 av text[]; tv text[]; sv text[]; rs text[]; ws text[]; screen text:=p->>'screen_status'; ver text:=p->>'screen_version'; modified timestamptz;
 old public.vv_live_open_evidence%ROWTYPE; budget public.vv_live_enrichment_budget%ROWTYPE;
 today date:=(now() AT TIME ZONE 'UTC')::date; stamp timestamptz:=now(); prefix text; why text; existed boolean; label_same boolean;
BEGIN
 IF k IS NULL OR public.vv_barcode_key(k) IS DISTINCT FROM k OR n IS NULL OR b IS NULL OR length(n) NOT BETWEEN 3 AND 300 OR length(b) NOT BETWEEN 2 AND 200
 OR n ~ '[[:cntrl:]<>]' OR b ~ '[[:cntrl:]<>]' OR lower(n) ~ '^(unknown|product|not available|n/?a|none|undefined)$' OR lower(b) ~ '^(unknown|unbranded|not available|n/?a|none|undefined)$'
 OR t IS NULL OR t NOT IN ('food','beauty','product','petfood') OR ver IS NULL OR ver !~ '^[a-f0-9]{16}$' OR screen IS NULL OR screen NOT IN ('Vegan','Not Vegan','Needs Verification') THEN RETURN 'invalid_evidence'; END IF;
 prefix:='https://world.'||CASE t WHEN 'food' THEN 'openfoodfacts' WHEN 'beauty' THEN 'openbeautyfacts' WHEN 'product' THEN 'openproductsfacts' WHEN 'petfood' THEN 'openpetfoodfacts' END||'.org/product/';
 IF u IS NULL OR left(u,length(prefix))<>prefix OR substr(u,length(prefix)+1) !~ '^[0-9]{8,14}$' OR lpad(substr(u,length(prefix)+1),14,'0')<>k OR public.vv_barcode_key(substr(u,length(prefix)+1)) IS DISTINCT FROM k THEN RETURN 'invalid_source'; END IF;
 IF raw IS NOT NULL AND (length(raw)>3500 OR raw ~ '[<>]' OR raw ~ '[[:cntrl:]]' OR lang IS NULL OR lang !~ '^[a-z]{2,3}$' OR lower(raw) ~ '^(unknown|unavailable|none|n/?a|tbd)$') THEN RETURN 'invalid_label'; END IF;
 IF pic IS NOT NULL AND (t<>'food' OR pic !~ '^https://images[.]openfoodfacts[.]org/images/products/([0-9]{8}|[0-9]{3}/[0-9]{3}/[0-9]{3}/[0-9]{1,5})/front(_[a-z]{2,3})?[.][1-9][0-9]{0,11}[.](100|200|400)[.]jpg$'
 OR ltrim(replace(regexp_replace(split_part(pic,'/images/products/',2),'/front.*$',''),'/',''),'0')<>ltrim(k,'0')) THEN RETURN 'invalid_photo'; END IF;
 IF raw IS NULL AND pic IS NULL THEN RETURN 'no_evidence'; END IF;
 SELECT coalesce(array_agg(DISTINCT x ORDER BY x),'{}') INTO av FROM jsonb_array_elements_text(coalesce(p->'allergens_tags','[]')) x;
 SELECT coalesce(array_agg(DISTINCT x ORDER BY x),'{}') INTO tv FROM jsonb_array_elements_text(coalesce(p->'traces_tags','[]')) x;
 SELECT coalesce(array_agg(DISTINCT x ORDER BY x),'{}') INTO sv FROM jsonb_array_elements_text(coalesce(p->'analysis_tags','[]')) x;
 SELECT coalesce(array_agg(x),'{}') INTO rs FROM jsonb_array_elements_text(coalesce(p->'screen_reasons','[]')) x;
 SELECT coalesce(array_agg(x),'{}') INTO ws FROM jsonb_array_elements_text(coalesce(p->'screen_warnings','[]')) x;
 IF cardinality(av)>50 OR cardinality(tv)>50 OR cardinality(sv)>50 OR cardinality(rs)>30 OR cardinality(ws)>30
 OR EXISTS(SELECT 1 FROM unnest(av||tv||sv) x WHERE x !~ '^[a-z]{2,3}:[a-z0-9][a-z0-9-]{0,90}$') 
 OR EXISTS(SELECT 1 FROM unnest(rs||ws) x WHERE length(x)>500 OR x ~ '[[:cntrl:]<>]') THEN RETURN 'invalid_metadata'; END IF;
 IF raw IS NULL THEN lang:=NULL; screen:='Needs Verification'; av:='{}';tv:='{}';sv:='{}';rs:=ARRAY['No complete ingredient list available.'];ws:='{}'; END IF;
 IF p->>'source_modified_at' IS NOT NULL THEN BEGIN modified:=(p->>'source_modified_at')::timestamptz; EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN RETURN 'invalid_metadata'; END; IF modified>stamp OR modified<'2000-01-01'::timestamptz THEN modified:=NULL; END IF; END IF;
 -- A declared animal allergen or unresolved source non-vegan tag cannot become Vegan.
 IF screen='Vegan' AND (av && ARRAY['en:eggs','en:milk','en:fish','en:crustaceans','en:molluscs'] OR sv && ARRAY['en:non-vegan','en:not-vegan']) THEN screen:='Needs Verification';rs:=ARRAY['External ingredient or allergen evidence conflicts with the ingredient list.']; END IF;
 SELECT * INTO budget FROM public.vv_live_enrichment_budget WHERE singleton FOR UPDATE;
 IF NOT FOUND THEN RETURN 'budget_unavailable'; END IF;
 SELECT * INTO old FROM public.vv_live_open_evidence WHERE code=k FOR UPDATE; existed:=FOUND;
 IF existed THEN
  IF old.conflict THEN RETURN 'conflict_held'; END IF;
  IF old.product_type<>t OR lower(old.name)<>lower(n) OR lower(old.brand)<>lower(b) THEN why:='Source identity changed; review exact package.';
  ELSIF old.ingredients_text IS NOT NULL AND raw IS NOT NULL AND (lower(regexp_replace(old.ingredients_text,'[[:space:]]+',' ','g'))<>lower(regexp_replace(raw,'[[:space:]]+',' ','g')) OR old.label_language<>lang) THEN why:='Source ingredient list changed; review exact package.';
  ELSIF old.ingredients_text IS NOT NULL AND raw IS NOT NULL AND ((cardinality(old.allergens_tags)>0 AND cardinality(av)>0 AND NOT old.allergens_tags<@av) OR (cardinality(old.analysis_tags)>0 AND cardinality(sv)>0 AND NOT old.analysis_tags<@sv) OR (cardinality(old.traces_tags)>0 AND cardinality(tv)>0 AND NOT old.traces_tags<@tv)) THEN why:='Source allergen, analysis or cross-contact evidence changed; review exact package.'; END IF;
  IF why IS NULL AND NOT (old.ingredients_text IS NULL AND raw IS NOT NULL) AND NOT (old.photo_url IS NULL AND pic IS NOT NULL)
   AND NOT (raw IS NOT NULL AND old.ingredients_text IS NOT NULL AND old.allergens_tags<@av AND old.traces_tags<@tv AND old.analysis_tags<@sv AND (old.label_observed_at<stamp-interval '30 days' OR old.screen_version<>ver OR NOT av<@old.allergens_tags OR NOT tv<@old.traces_tags OR NOT sv<@old.analysis_tags)) THEN RETURN 'already_saved'; END IF;
 END IF;
 IF budget.used_total>=100000 OR (budget.budget_day=today AND budget.used_today>=1000) OR pg_catalog.pg_database_size(pg_catalog.current_database())>=5368709120 THEN RETURN 'capacity_hold'; END IF;
 IF NOT existed THEN
  INSERT INTO public.vv_live_open_evidence(code,name,brand,product_type,source_url,ingredients_text,label_language,label_observed_at,source_modified_at,allergens_tags,traces_tags,analysis_tags,photo_url,photo_license,photo_observed_at,screen_status,screen_reasons,screen_warnings,screen_version)
  VALUES(k,n,b,t,u,raw,lang,CASE WHEN raw IS NOT NULL THEN stamp END,modified,av,tv,sv,pic,CASE WHEN pic IS NOT NULL THEN 'CC BY-SA (Open Food Facts contributors)' END,CASE WHEN pic IS NOT NULL THEN stamp END,screen,rs,ws,ver);
 ELSIF why IS NOT NULL THEN
  UPDATE public.vv_live_open_evidence SET conflict=true,conflict_reason=why,conflicting_label=raw,conflict_at=stamp,screen_status='Needs Verification',screen_reasons=ARRAY[why],updated_at=stamp WHERE code=k;
 ELSE
  -- Only fill missing fields. Identical labels can refresh their screening; omitted tags never clear prior tags.
  label_same:=raw IS NOT NULL AND (old.ingredients_text IS NULL OR (old.allergens_tags<@av AND old.traces_tags<@tv AND old.analysis_tags<@sv));
  UPDATE public.vv_live_open_evidence SET ingredients_text=coalesce(old.ingredients_text,raw),label_language=coalesce(old.label_language,lang),
   label_observed_at=CASE WHEN label_same THEN stamp ELSE old.label_observed_at END,source_modified_at=CASE WHEN label_same THEN coalesce(modified,old.source_modified_at) ELSE old.source_modified_at END,
   allergens_tags=CASE WHEN label_same THEN av ELSE old.allergens_tags END,traces_tags=CASE WHEN label_same THEN tv ELSE old.traces_tags END,analysis_tags=CASE WHEN label_same THEN sv ELSE old.analysis_tags END,
   photo_url=coalesce(old.photo_url,pic),photo_license=coalesce(old.photo_license,CASE WHEN pic IS NOT NULL THEN 'CC BY-SA (Open Food Facts contributors)' END),photo_observed_at=coalesce(old.photo_observed_at,CASE WHEN pic IS NOT NULL THEN stamp END),
   screen_status=CASE WHEN label_same THEN screen ELSE old.screen_status END,screen_reasons=CASE WHEN label_same THEN rs ELSE old.screen_reasons END,screen_warnings=CASE WHEN label_same THEN ws ELSE old.screen_warnings END,
   screen_version=CASE WHEN label_same THEN ver ELSE old.screen_version END,screened_at=CASE WHEN label_same THEN stamp ELSE old.screened_at END,updated_at=stamp WHERE code=k;
 END IF;
 UPDATE public.vv_live_enrichment_budget SET budget_day=today,used_today=CASE WHEN budget.budget_day=today THEN budget.used_today+1 ELSE 1 END,used_total=budget.used_total+1 WHERE singleton;
 RETURN CASE WHEN why IS NOT NULL THEN 'conflict_held' WHEN existed THEN 'enriched' ELSE 'saved' END;
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_save_live_open_evidence_v1(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_save_live_open_evidence_v1(jsonb) TO service_role;
