-- Reject malformed, credential-bearing, and reserved test links before public listing.
-- This validates syntax only; an administrator must still verify ownership and destination.
CREATE FUNCTION public.vv_org_public_https(raw text)
RETURNS boolean
LANGUAGE sql IMMUTABLE SECURITY INVOKER SET search_path TO ''
AS $$
 SELECT coalesce(
   length(raw)<=2048 AND position(chr(92) in raw)=0
   AND (m)[1] IS NOT NULL
   AND (m)[1] ~* '[.][a-z][a-z0-9-]*$'
   AND (m)[1] !~* '(^|[.])(example[.](com|net|org)|example|invalid|test|localhost|local|onion)$'
   AND (m)[1] !~ '(^|[.])-|-(?:[.]|$)'
   AND NOT EXISTS(SELECT 1 FROM unnest(string_to_array((m)[1],'.')) l WHERE length(l)>63)
   AND ((m)[2] IS NULL OR (m)[2]::integer BETWEEN 1 AND 65535)
 ,false)
 FROM (SELECT regexp_match(raw,'^https://([a-z0-9-]+(?:[.][a-z0-9-]+)+)[.]?(?::([0-9]{1,5}))?(?:[/?#][^[:space:][:cntrl:]]*)?$','i') AS m) parsed
$$;
REVOKE EXECUTE ON FUNCTION public.vv_org_public_https(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.vv_org_public_https(text) TO authenticated, service_role;
ALTER TABLE public.vv_animal_organizations ADD CONSTRAINT vv_animal_organizations_approved_public_links
CHECK (state <> 'approved' OR (public.vv_org_public_https(donation_url) AND (logo_url='' OR public.vv_org_public_https(logo_url))));
CREATE OR REPLACE FUNCTION public.vv_decide_animal_application(p_id uuid, p_decision text, p_verified boolean, p_notes text, p_public_description text)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare a public.vv_animal_applications%rowtype; notes text:=coalesce(btrim(p_notes),''); descr text:=coalesce(btrim(p_public_description),'');
begin
 if auth.uid() is null or not exists(select 1 from public.vv_admins where user_id=auth.uid()) then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_decision not in ('approve','pending','reject') or p_decision is null then raise exception 'Choose a valid decision'; end if;
 if length(notes)>3000 or length(descr)>1000 then raise exception 'Notes or description are too long'; end if;
 select * into a from public.vv_animal_applications where id=p_id and status='pending' for update;
 if not found then raise exception 'Application already reviewed or not found. Refresh applications.'; end if;
 if p_decision='approve' then
  if p_verified is distinct from true then raise exception 'Confirm verification before publishing'; end if;
  if not public.vv_org_public_https(a.website) or not public.vv_org_public_https(a.donation_url) then raise exception 'Invalid, non-public, or placeholder links cannot be published'; end if;
  if exists(select 1 from public.vv_animal_organizations where donation_url=a.donation_url) then raise exception 'An organization already uses this donation link. Review the existing listing first.'; end if;
  insert into public.vv_animal_organizations(id,name,kind,location,description,donation_url,logo_url,tax_status,state) values(a.id,a.name,a.kind,a.location,descr,a.donation_url,'','unverified','approved');
  update public.vv_animal_applications set status='reviewed',review_notes=notes where id=a.id;
  return 'approved';
 elsif p_decision='reject' then
  if notes='' then raise exception 'Enter a reason for rejection'; end if;
  update public.vv_animal_applications set status='rejected',review_notes=notes where id=a.id;
  return 'rejected';
 else
  update public.vv_animal_applications set review_notes=notes where id=a.id;
  return 'pending';
 end if;
end $function$;
