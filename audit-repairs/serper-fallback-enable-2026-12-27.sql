-- Applied live Dec 27, 2026; bounded customer fallback. Service role only; no credential in source.
SET LOCAL lock_timeout='4s';
CREATE OR REPLACE FUNCTION public.vv_serper_trial_capacity_v2() RETURNS text
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE total bigint; today_count bigint; held boolean; utc_start timestamptz:=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 SELECT count(*), count(*) FILTER(WHERE ts>=utc_start),
 coalesce(bool_or(ts>=utc_start AND status IN ('credential_rejected','rate_limited')),false)
 INTO total,today_count,held
 FROM (
  SELECT reserved_at AS ts,outcome AS status FROM public.vv_serper_trial_attempts
  UNION ALL SELECT reserved_at,outcome FROM public.vv_serper_photo_attempts
  UNION ALL SELECT reserved_at,outcome FROM public.vv_serper_retry_history
  UNION ALL SELECT reserved_at,CASE WHEN provider_http IN(401,403) THEN 'credential_rejected' WHEN provider_http IN(402,429) THEN 'rate_limited' ELSE outcome END FROM public.vv_serper_page_reader_pilot
  UNION ALL SELECT retry_reserved_at,CASE WHEN retry_provider_http IN(401,403) THEN 'credential_rejected' WHEN retry_provider_http IN(402,429) THEN 'rate_limited' ELSE retry_outcome END FROM public.vv_serper_page_reader_pilot WHERE retry_reserved_at IS NOT NULL
 ) attempts;
 IF total>=2500 OR today_count>=100 THEN RETURN 'trial_limit'; END IF;
 IF held THEN RETURN 'provider_hold'; END IF;
 RETURN 'available';
END $$;
CREATE OR REPLACE FUNCTION public.vv_reserve_serper_trial_v1(p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ declare k text:=public.vv_barcode_key(p_code); previous public.vv_serper_trial_attempts%rowtype; capacity text; retry boolean:=false; begin if k is null or k<>p_code then return jsonb_build_object('status','invalid_gtin'); end if; perform pg_catalog.pg_advisory_xact_lock(794562120); select * into previous from public.vv_serper_trial_attempts where code=k; if found then retry:=previous.outcome='unavailable' and previous.reserved_at<now()-interval '24 hours' and not exists(select 1 from public.vv_serper_retry_history where code=k); if not retry then return jsonb_build_object('status','already_attempted','urls',previous.urls); end if; end if; if exists(select 1 from public.vv_live_open_evidence where code=k and not conflict and screen_status in ('Vegan','Not Vegan') and ingredients_text is not null and label_observed_at>now()-interval '30 days') or exists(select 1 from public.vv_live_usda_evidence where code=k and not conflict and screen_status in ('Vegan','Not Vegan') and ingredients_text is not null and label_observed_at>now()-interval '30 days') then return jsonb_build_object('status','not_needed'); end if; capacity:=public.vv_serper_trial_capacity_v2(); if capacity<>'available' then return jsonb_build_object('status',capacity); end if; if retry then insert into public.vv_serper_retry_history values(k,previous.reserved_at,previous.outcome); update public.vv_serper_trial_attempts set reserved_at=now(),outcome='reserved',urls='{}' where code=k; else insert into public.vv_serper_trial_attempts(code) values(k); end if; return jsonb_build_object('status','reserved'); end $function$
;
REVOKE ALL ON FUNCTION public.vv_serper_trial_capacity_v2(),public.vv_reserve_serper_trial_v1(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_serper_trial_capacity_v2(),public.vv_reserve_serper_trial_v1(text) TO service_role;