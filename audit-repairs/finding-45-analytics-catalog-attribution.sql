-- Fix analytics identity attribution using the unambiguous product catalog and independent nonempty label fallbacks.
CREATE OR REPLACE FUNCTION public.vv_admin_analytics(p_period text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare cutoff timestamptz; result jsonb;
begin
  if auth.uid() is null or not exists(select 1 from public.vv_admins where user_id=auth.uid()) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
  cutoff := case p_period when 'day' then date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'
    when 'month' then date_trunc('month',now() at time zone 'UTC') at time zone 'UTC'
    when 'all' then '-infinity'::timestamptz else null end;
  if cutoff is null then raise exception 'Invalid period'; end if;
  with ev as (select * from public.vv_analytics_events where created_at>=cutoff),
  labels as (
   select k.code,
     coalesce(nullif(btrim(p.product_name),''),n.product_name,'') as product_name,
     coalesce(nullif(btrim(p.brand),''),b.brand,'') as brand
   from (select distinct code from ev) k
   left join lateral (
     select min(product_name) as product_name,min(brand) as brand
     from public.products
     where public.vv_barcode_key(barcode)=k.code
     having count(*)=1
   ) p on true
   left join lateral (
     select btrim(product_name) as product_name from public.vv_analytics_events
     where code=k.code and nullif(btrim(product_name),'') is not null order by created_at desc,id desc limit 1
   ) n on true
   left join lateral (
     select btrim(brand) as brand from public.vv_analytics_events
     where code=k.code and nullif(btrim(brand),'') is not null order by created_at desc,id desc limit 1
   ) b on true
 ),
  labeled as (select e.*,coalesce(nullif(l.product_name,''),e.code) as pname,coalesce(nullif(l.brand,''),'Unknown brand') as bname from ev e left join labels l using(code)),
  amazon_totals as (select count(*) clicks, count(*) filter(where placement='lookup') scanned_product_clicks, count(*) filter(where placement='alternative') alternative_clicks from ev where kind='amazon_click'),
  amazon_products as (select pname||' ('||code||')' label,bname brand,count(*) clicks from labeled where kind='amazon_click' group by code,pname,bname order by count(*) desc,code limit 20),
  totals as (select count(*) filter(where kind='scan') scans,count(*) filter(where kind='product_view') product_views,count(*) filter(where kind='alternative_view') alternative_views,count(*) filter(where kind='website_click') website_clicks,count(*) filter(where kind='search_click') search_clicks from ev),
  products as (select pname||' ('||code||')' label,count(*) filter(where kind='scan') scans,count(*) filter(where kind in ('product_view','alternative_view')) views,count(*) filter(where kind='alternative_view') alternative_views,count(*) filter(where kind='website_click') website_clicks,count(*) filter(where kind='search_click') search_clicks from labeled group by code,pname order by count(*) desc,code limit 100),
  brands as (select bname label,count(*) filter(where kind='scan') scans,count(*) filter(where kind in ('product_view','alternative_view')) views,count(*) filter(where kind='alternative_view') alternative_views,count(*) filter(where kind='website_click') website_clicks,count(*) filter(where kind='search_click') search_clicks from labeled group by bname order by count(*) desc,bname limit 100)
  select jsonb_build_object('amazon',jsonb_build_object('totals',(select to_jsonb(a) from amazon_totals a),'products',coalesce((select jsonb_agg(to_jsonb(p) order by p.clicks desc,p.label) from amazon_products p),'[]'::jsonb)),'totals',(select to_jsonb(t) from totals t),'products',coalesce((select jsonb_agg(to_jsonb(p)) from products p),'[]'::jsonb),'brands',coalesce((select jsonb_agg(to_jsonb(b)) from brands b),'[]'::jsonb)) into result;
  return result;
end; $function$;
CREATE OR REPLACE FUNCTION public.vv_admin_sponsor_report(p_start date, p_end date, p_brand text DEFAULT NULL::text, p_codes text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.vv_admins where user_id=auth.uid()) then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_start is null or p_end is null or not isfinite(p_start) or not isfinite(p_end) or p_end<p_start then raise exception 'Invalid reporting dates'; end if;
 if nullif(btrim(p_brand),'') is null and coalesce(cardinality(p_codes),0)=0 then raise exception 'Specify a sponsor brand or product codes'; end if;
 with ev as (select * from public.vv_analytics_events where created_at >= (p_start::timestamp at time zone 'UTC') and created_at < ((p_end+1)::timestamp at time zone 'UTC')),
 labels as (
   select k.code,
     coalesce(nullif(btrim(p.product_name),''),n.product_name,'') as product_name,
     coalesce(nullif(btrim(p.brand),''),b.brand,'') as brand
   from (select distinct code from ev) k
   left join lateral (
     select min(product_name) as product_name,min(brand) as brand
     from public.products
     where public.vv_barcode_key(barcode)=k.code
     having count(*)=1
   ) p on true
   left join lateral (
     select btrim(product_name) as product_name from public.vv_analytics_events
     where code=k.code and nullif(btrim(product_name),'') is not null order by created_at desc,id desc limit 1
   ) n on true
   left join lateral (
     select btrim(brand) as brand from public.vv_analytics_events
     where code=k.code and nullif(btrim(brand),'') is not null order by created_at desc,id desc limit 1
   ) b on true
 ),
 filtered as (select e.*,coalesce(nullif(l.product_name,''),nullif(e.product_name,''),e.code) as pname,coalesce(nullif(l.brand,''),nullif(e.brand,''),'Unknown brand') as bname from ev e left join labels l using(code) where (nullif(btrim(p_brand),'') is null or lower(btrim(coalesce(nullif(l.brand,''),e.brand)))=lower(btrim(p_brand))) and (coalesce(cardinality(p_codes),0)=0 or e.code=any(p_codes))),
 counts as (select count(*) filter(where kind='scan') as scans,count(*) filter(where kind='product_view') as product_views,count(*) filter(where kind='alternative_view') as alternative_views,count(*) filter(where kind='website_click') as website_clicks,count(*) filter(where kind='search_click') as search_clicks,count(*) filter(where kind='product_listing_click') as listing_clicks from filtered),
 products as (select code,pname as product_name,bname as brand,count(*) filter(where kind='scan') as scans,count(*) filter(where kind='product_view') as product_views,count(*) filter(where kind='alternative_view') as alternative_views,count(*) filter(where kind='website_click') as website_clicks,count(*) filter(where kind='search_click') as search_clicks,count(*) filter(where kind='product_listing_click') as listing_clicks from filtered group by code,pname,bname)
 select jsonb_build_object('start_date',p_start,'end_date',p_end,'timezone','UTC','brand_filter',p_brand,'totals',(select to_jsonb(c) from counts c),'products',coalesce((select jsonb_agg(to_jsonb(p) order by p.product_name,p.code) from products p),'[]'::jsonb)) into result;
 return result;
end; $function$;
