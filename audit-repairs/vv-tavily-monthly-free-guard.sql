-- Applied to production on 2026-12-29. One free basic provider call per reservation.
BEGIN;
CREATE TABLE IF NOT EXISTS public.vv_tavily_monthly_budget (
 period date PRIMARY KEY CHECK (extract(day FROM period)=1),
 used integer NOT NULL CHECK (used BETWEEN 0 AND 1000)
);
CREATE TABLE IF NOT EXISTS public.vv_tavily_monthly_attempts (
 period date NOT NULL REFERENCES public.vv_tavily_monthly_budget(period),
 code text NOT NULL CHECK(code ~ '^[0-9]{14}$'),
 PRIMARY KEY(period,code)
);
ALTER TABLE public.vv_tavily_monthly_budget ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vv_tavily_monthly_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vv_tavily_monthly_budget,public.vv_tavily_monthly_attempts FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.vv_tavily_monthly_budget,public.vv_tavily_monthly_attempts TO service_role;
CREATE OR REPLACE FUNCTION public.vv_reserve_tavily_monthly_v1(p_code text)
RETURNS jsonb LANGUAGE plpgsql SET search_path TO '' AS $function$
DECLARE month_start date:=date_trunc('month',timezone('UTC',now()))::date; n integer;
BEGIN
 IF p_code IS NULL OR p_code !~ '^[0-9]{14}$' OR p_code='00000000000000' OR
   (SELECT sum(substr(p_code,i,1)::int * CASE WHEN i%2=1 THEN 3 ELSE 1 END) FROM generate_series(1,14) i)%10<>0 THEN
   RETURN jsonb_build_object('status','invalid_gtin');
 END IF;
 INSERT INTO public.vv_tavily_monthly_budget(period,used) VALUES(month_start,0) ON CONFLICT DO NOTHING;
 SELECT used INTO n FROM public.vv_tavily_monthly_budget WHERE period=month_start FOR UPDATE;
 IF n>=1000 THEN RETURN jsonb_build_object('status','monthly_limit','used',n); END IF;
 INSERT INTO public.vv_tavily_monthly_attempts(period,code) VALUES(month_start,p_code) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','already_attempted','used',n); END IF;
 UPDATE public.vv_tavily_monthly_budget SET used=used+1 WHERE period=month_start RETURNING used INTO n;
 RETURN jsonb_build_object('status','reserved','used',n);
END $function$;
REVOKE ALL ON FUNCTION public.vv_reserve_tavily_monthly_v1(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.vv_reserve_tavily_monthly_v1(text) TO service_role;
-- December account usage before this guard was not verifiable: hold the remainder.
INSERT INTO public.vv_tavily_monthly_budget(period,used) VALUES ('2026-12-01',1000) ON CONFLICT DO NOTHING;
COMMIT;
