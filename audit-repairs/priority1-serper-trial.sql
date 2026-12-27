-- Trial budget: each reserved request counts, including failures/timeouts.
-- One reservation per canonical barcode, lifetime cap 2500, daily cap 100.
-- Search links are discovery pointers, never product evidence.
BEGIN;
SET LOCAL lock_timeout = '4s';
CREATE TABLE public.vv_serper_trial_attempts (
 code text PRIMARY KEY CHECK (code ~ '^[0-9]{14}$'),
 reserved_at timestamptz NOT NULL DEFAULT now(),
 outcome text NOT NULL DEFAULT 'reserved' CHECK (outcome IN ('reserved','candidates_unreviewed','no_matching_candidates','credential_rejected','rate_limited','unavailable')),
 urls text[] NOT NULL DEFAULT '{}' CHECK (cardinality(urls)<=5)
);
ALTER TABLE public.vv_serper_trial_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_serper_trial_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.vv_serper_trial_attempts TO service_role;
CREATE FUNCTION public.vv_reserve_serper_trial_v1(p_code text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE k text:=public.vv_barcode_key(p_code); previous public.vv_serper_trial_attempts%ROWTYPE; total integer; today_count integer;
BEGIN
 IF k IS NULL OR k<>p_code THEN RETURN jsonb_build_object('status','invalid_gtin'); END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(794562120);
 SELECT * INTO previous FROM public.vv_serper_trial_attempts WHERE code=k;
 IF FOUND THEN RETURN jsonb_build_object('status','already_attempted','urls',previous.urls); END IF;
 -- Fresh, nonconflicting source evidence means a web search isn't necessary.
 IF EXISTS (SELECT 1 FROM public.vv_live_open_evidence WHERE code=k AND NOT conflict AND screen_status IN ('Vegan','Not Vegan') AND ingredients_text IS NOT NULL AND label_observed_at>now()-interval '30 days')
 OR EXISTS (SELECT 1 FROM public.vv_live_usda_evidence WHERE code=k AND NOT conflict AND screen_status IN ('Vegan','Not Vegan') AND ingredients_text IS NOT NULL AND label_observed_at>now()-interval '30 days')
 THEN RETURN jsonb_build_object('status','not_needed'); END IF;
 SELECT count(*),count(*) FILTER(WHERE reserved_at >= date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') INTO total,today_count FROM public.vv_serper_trial_attempts;
 IF total>=2500 OR today_count>=100 THEN RETURN jsonb_build_object('status','trial_limit'); END IF;
 -- Stop for the UTC day after explicit credential/rate failures rather than
 -- burning additional search attempts on a broken or exhausted account.
 IF EXISTS (SELECT 1 FROM public.vv_serper_trial_attempts WHERE reserved_at>=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AND outcome IN ('credential_rejected','rate_limited'))
 THEN RETURN jsonb_build_object('status','provider_hold'); END IF;
 INSERT INTO public.vv_serper_trial_attempts(code) VALUES(k);
 RETURN jsonb_build_object('status','reserved');
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_reserve_serper_trial_v1(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vv_reserve_serper_trial_v1(text) TO service_role;
CREATE FUNCTION public.vv_finish_serper_trial_v1(p_code text,p_outcome text,p_urls text[]) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF p_outcome NOT IN ('candidates_unreviewed','no_matching_candidates','credential_rejected','rate_limited','unavailable') OR p_urls IS NULL OR cardinality(p_urls)>5
 OR EXISTS (SELECT 1 FROM unnest(p_urls) u WHERE u IS NULL OR length(u)>2000 OR u !~ '^https://' OR u ~ '[[:cntrl:]<>]') THEN RETURN false; END IF;
 UPDATE public.vv_serper_trial_attempts SET outcome=p_outcome,urls=p_urls WHERE code=p_code AND outcome='reserved';
 RETURN FOUND;
END $$;
REVOKE EXECUTE ON FUNCTION public.vv_finish_serper_trial_v1(text,text,text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vv_finish_serper_trial_v1(text,text,text[]) TO service_role;
COMMIT;
