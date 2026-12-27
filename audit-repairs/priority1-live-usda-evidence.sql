-- CC0 USDA evidence is separate from the ODbL Open Facts layer.
SET LOCAL lock_timeout='4s';
CREATE TABLE public.vv_live_usda_evidence(
 code text PRIMARY KEY CHECK(public.vv_barcode_key(code) IS NOT NULL AND public.vv_barcode_key(code)=code),
 name text NOT NULL CHECK(length(btrim(name)) BETWEEN 3 AND 300),
 brand text NOT NULL CHECK(length(btrim(brand)) BETWEEN 2 AND 200),
 fdc_id bigint NOT NULL CHECK(fdc_id BETWEEN 1 AND 999999999),
 source_url text GENERATED ALWAYS AS ('https://fdc.nal.usda.gov/food-details/'||fdc_id::text||'/nutrients') STORED,
 source_license text NOT NULL DEFAULT 'CC0 1.0 (USDA FoodData Central)' CHECK(source_license='CC0 1.0 (USDA FoodData Central)'),
 ingredients_text text CHECK(ingredients_text IS NULL OR length(btrim(ingredients_text)) BETWEEN 1 AND 3500),
 label_observed_at timestamptz,source_modified_at timestamptz,
 screen_status text NOT NULL CHECK(screen_status IN ('Vegan','Not Vegan','Needs Verification')),
 screen_reasons text[] NOT NULL DEFAULT '{}' CHECK(cardinality(screen_reasons)<=30),
 screen_warnings text[] NOT NULL DEFAULT '{}' CHECK(cardinality(screen_warnings)<=30),
 screen_version text NOT NULL CHECK(screen_version ~ '^[a-f0-9]{16}$'),
 screened_at timestamptz NOT NULL DEFAULT now(),
 conflict boolean NOT NULL DEFAULT false,conflict_reason text,conflicting_label text CHECK(conflicting_label IS NULL OR length(conflicting_label)<=3500),conflict_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK((ingredients_text IS NULL AND label_observed_at IS NULL AND screen_status='Needs Verification') OR (ingredients_text IS NOT NULL AND label_observed_at IS NOT NULL)),
 CHECK(NOT conflict OR screen_status='Needs Verification')
);
ALTER TABLE public.vv_live_usda_evidence ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_live_usda_evidence FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.vv_live_usda_evidence TO anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.vv_live_usda_evidence TO service_role;
CREATE POLICY vv_live_usda_evidence_read ON public.vv_live_usda_evidence FOR SELECT TO anon,authenticated USING(true);
CREATE FUNCTION public.vv_save_live_usda_evidence_v1(p jsonb) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE k text:=p->>'code'; n text:=btrim(p->>'name'); b text:=btrim(p->>'brand'); id bigint; raw text:=nullif(btrim(p->>'ingredients_text'),''); screen text:=p->>'screen_status'; ver text:=p->>'screen_version';
 rs text[]; ws text[]; old public.vv_live_usda_evidence%ROWTYPE; budget public.vv_live_enrichment_budget%ROWTYPE; stamp timestamptz:=now(); today date:=(now() AT TIME ZONE 'UTC')::date; modified timestamptz; existed boolean; why text;
BEGIN
 IF k IS NULL OR public.vv_barcode_key(k) IS DISTINCT FROM k OR n IS NULL OR b IS NULL OR length(n) NOT BETWEEN 3 AND 300 OR length(b) NOT BETWEEN 2 AND 200 OR n ~ '[[:cntrl:]<>]' OR b ~ '[[:cntrl:]<>]'
 OR lower(n) ~ '^(unknown|product|not available|n/?a|none|undefined)$' OR lower(b) ~ '^(unknown|unbranded|not available|n/?a|none|undefined)$'
 OR p->>'fdc_id' IS NULL OR p->>'fdc_id' !~ '^[1-9][0-9]{0,8}$' OR ver IS NULL OR ver !~ '^[a-f0-9]{16}$' OR screen IS NULL OR screen NOT IN ('Vegan','Not Vegan','Needs Verification') THEN RETURN 'invalid_evidence'; END IF;
 id:=(p->>'fdc_id')::bigint;
 IF raw IS NOT NULL AND (length(raw)>3500 OR raw ~ '[<>[:cntrl:]]' OR lower(raw) ~ '^(unknown|unavailable|none|n/?a|tbd)$') THEN RETURN 'invalid_label'; END IF;
 SELECT coalesce(array_agg(x),'{}') INTO rs FROM jsonb_array_elements_text(coalesce(p->'screen_reasons','[]')) x;
 SELECT coalesce(array_agg(x),'{}') INTO ws FROM jsonb_array_elements_text(coalesce(p->'screen_warnings','[]')) x;
 IF cardinality(rs)>30 OR cardinality(ws)>30 OR EXISTS(SELECT 1 FROM unnest(rs||ws) x WHERE length(x)>500 OR x ~ '[[:cntrl:]<>]') THEN RETURN 'invalid_metadata'; END IF;
 IF raw IS NULL THEN screen:='Needs Verification';rs:=ARRAY['No complete ingredient list available.'];ws:='{}'; END IF;
 IF p->>'source_modified_at' IS NOT NULL THEN BEGIN modified:=(p->>'source_modified_at')::timestamptz; EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow THEN RETURN 'invalid_metadata'; END; IF modified>stamp OR modified<'2000-01-01'::timestamptz THEN modified:=NULL; END IF; END IF;
 SELECT * INTO budget FROM public.vv_live_enrichment_budget WHERE singleton FOR UPDATE; IF NOT FOUND THEN RETURN 'budget_unavailable'; END IF;
 SELECT * INTO old FROM public.vv_live_usda_evidence WHERE code=k FOR UPDATE; existed:=FOUND;
 IF existed THEN
  IF old.conflict THEN RETURN 'conflict_held'; END IF;
  IF lower(old.name)<>lower(n) OR lower(old.brand)<>lower(b) THEN why:='USDA product identity changed; review exact package.';
  ELSIF old.ingredients_text IS NOT NULL AND raw IS NOT NULL AND lower(regexp_replace(old.ingredients_text,'[[:space:]]+',' ','g'))<>lower(regexp_replace(raw,'[[:space:]]+',' ','g')) THEN why:='USDA ingredient list changed; review exact package.'; END IF;
  IF why IS NULL AND NOT(old.ingredients_text IS NULL AND raw IS NOT NULL) AND NOT(raw IS NOT NULL AND old.ingredients_text IS NOT NULL AND (old.label_observed_at<stamp-interval '30 days' OR old.screen_version<>ver)) THEN RETURN 'already_saved'; END IF;
 END IF;
 IF budget.used_total>=100000 OR (budget.budget_day=today AND budget.used_today>=1000) OR pg_database_size(current_database())>=5368709120 THEN RETURN 'capacity_hold'; END IF;
 IF NOT existed THEN INSERT INTO public.vv_live_usda_evidence(code,name,brand,fdc_id,ingredients_text,label_observed_at,source_modified_at,screen_status,screen_reasons,screen_warnings,screen_version)
 VALUES(k,n,b,id,raw,CASE WHEN raw IS NOT NULL THEN stamp END,modified,screen,rs,ws,ver);
 ELSIF why IS NOT NULL THEN UPDATE public.vv_live_usda_evidence SET conflict=true,conflict_reason=why,conflicting_label=raw,conflict_at=stamp,screen_status='Needs Verification',screen_reasons=ARRAY[why],updated_at=stamp WHERE code=k;
 ELSE UPDATE public.vv_live_usda_evidence SET ingredients_text=coalesce(old.ingredients_text,raw),label_observed_at=CASE WHEN raw IS NOT NULL THEN stamp ELSE old.label_observed_at END,source_modified_at=coalesce(modified,old.source_modified_at),
 fdc_id=CASE WHEN old.ingredients_text IS NULL AND raw IS NOT NULL THEN id ELSE old.fdc_id END,screen_status=screen,screen_reasons=rs,screen_warnings=ws,screen_version=ver,screened_at=stamp,updated_at=stamp WHERE code=k; END IF;
 UPDATE public.vv_live_enrichment_budget SET budget_day=today,used_today=CASE WHEN budget.budget_day=today THEN budget.used_today+1 ELSE 1 END,used_total=budget.used_total+1 WHERE singleton;
 RETURN CASE WHEN why IS NOT NULL THEN 'conflict_held' WHEN existed THEN 'enriched' ELSE 'saved' END;
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_save_live_usda_evidence_v1(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_save_live_usda_evidence_v1(jsonb) TO service_role;
