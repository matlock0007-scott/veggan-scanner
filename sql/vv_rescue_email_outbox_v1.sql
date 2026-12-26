-- Historical first migration. Apply the signed-ticket migration before enabling dispatch or deploying the worker.
-- Verified Vegan additive rescue-email outbox. No prior application or organization is modified.
create table if not exists public.vv_rescue_email_log (
 id uuid primary key default gen_random_uuid(),
 application_id uuid references public.vv_animal_applications(id) on delete cascade,
 email_kind text not null check (email_kind in ('confirmation','welcome')),
 dedupe_key text not null unique,
 organization_name text not null,
 recipient text,
 delivery_status text not null default 'queued' check (delivery_status in ('queued','sending','retry','sent','suppressed','needs_review','failed')),
 attempt_count integer not null default 0 check (attempt_count between 0 and 4),
 first_attempt_at timestamptz,
 last_attempt_at timestamptz,
 next_attempt_at timestamptz not null default now(),
 claim_id uuid,
 provider_message_id text,
 error_code text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.vv_rescue_email_log enable row level security;
revoke all on public.vv_rescue_email_log from public, anon, authenticated;
grant select,insert,update,delete on public.vv_rescue_email_log to service_role;
create index if not exists vv_rescue_email_due_idx on public.vv_rescue_email_log(next_attempt_at,created_at) where delivery_status in ('queued','retry','sending');
create index if not exists vv_rescue_email_application_idx on public.vv_rescue_email_log(application_id);
create or replace function public.vv_rescue_normal_name(p_name text)
returns text language sql immutable set search_path='' as $$
 select btrim(regexp_replace(lower(coalesce(p_name,'')), '[[:space:][:punct:]]+', ' ', 'g'))
$$;
create or replace function public.vv_rescue_is_sunny(p_name text,p_website text)
returns boolean language sql immutable set search_path='' as $$
 select regexp_replace(lower(coalesce(p_name,'')||' '||coalesce(p_website,'')), '[^[:alnum:]]', '', 'g') like '%sunnypits%'
$$;
revoke all on function public.vv_rescue_normal_name(text),public.vv_rescue_is_sunny(text,text) from public,anon,authenticated;
grant execute on function public.vv_rescue_normal_name(text),public.vv_rescue_is_sunny(text,text) to service_role;
-- Mark existing reviewed organizations as historical; never back-send a welcome.
insert into public.vv_rescue_email_log(application_id,email_kind,dedupe_key,organization_name,delivery_status,error_code)
select id,'welcome','welcome:'||public.vv_rescue_normal_name(name),name,'suppressed','historical_no_resend'
from public.vv_animal_applications where status='reviewed'
on conflict(dedupe_key) do nothing;
insert into public.vv_rescue_email_log(email_kind,dedupe_key,organization_name,delivery_status,error_code)
values('welcome','welcome:sunny pits rescue','Sunny Pits Rescue','suppressed','previously_sent')
on conflict(dedupe_key) do nothing;

-- OUTBOX TRIGGER: confirmation goes only to the applicant's verified sign-in email.
-- A welcome is queued only for an actual, approved public organization.
create or replace function public.vv_queue_rescue_email()
returns trigger language plpgsql security definer set search_path='' as $$
declare recipient_address text; key_value text; is_sunny boolean; org_name text;
begin
 if tg_op='INSERT' then
  if new.status <> 'pending' or not new.consent then return new; end if;
  select lower(email) into recipient_address from auth.users where id=new.applicant_id and email_confirmed_at is not null;
  insert into public.vv_rescue_email_log(application_id,email_kind,dedupe_key,organization_name,recipient,delivery_status,error_code)
  values(new.id,'confirmation','confirmation:'||new.id::text,new.name,recipient_address,
   case when recipient_address is null then 'suppressed' else 'queued' end,
   case when recipient_address is null then 'verified_account_email_unavailable' end)
  on conflict(dedupe_key) do nothing;
 elsif tg_op='UPDATE' then
  if old.status='pending' and new.status='reviewed' and new.consent and exists(
   select 1 from public.vv_animal_organizations where id=new.id and state='approved'
  ) then
   org_name:=public.vv_rescue_normal_name(new.name);
   key_value:='welcome:'||org_name;
   is_sunny:=public.vv_rescue_is_sunny(new.name,new.website);
   insert into public.vv_rescue_email_log(application_id,email_kind,dedupe_key,organization_name,recipient,delivery_status,error_code)
   values(new.id,'welcome',key_value,new.name,case when is_sunny then null else lower(new.contact_email) end,
     case when is_sunny then 'suppressed' else 'queued' end,case when is_sunny then 'previously_sent' end)
   on conflict(dedupe_key) do nothing;
  end if;
 end if;
 return new;
end $$;
revoke all on function public.vv_queue_rescue_email() from public,anon,authenticated;
drop trigger if exists vv_rescue_confirmation_outbox on public.vv_animal_applications;
create trigger vv_rescue_confirmation_outbox after insert on public.vv_animal_applications for each row execute function public.vv_queue_rescue_email();
drop trigger if exists vv_rescue_welcome_outbox on public.vv_animal_applications;
create trigger vv_rescue_welcome_outbox after update of status on public.vv_animal_applications for each row execute function public.vv_queue_rescue_email();

-- Private worker credential generated and stored in Vault, never returned to the caller.
do $$
begin
 if not exists(select 1 from vault.secrets where name='vv_rescue_worker_v1') then
  perform vault.create_secret(replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''),'vv_rescue_worker_v1','Verified Vegan rescue outbox worker credential');
 end if;
end $$;
create or replace function public.vv_rescue_validate_worker(p_token text)
returns boolean language sql security definer set search_path='' as $$
 select coalesce(length(p_token)=64 and exists(select 1 from vault.decrypted_secrets where name='vv_rescue_worker_v1' and decrypted_secret=p_token),false)
$$;
revoke all on function public.vv_rescue_validate_worker(text) from public,anon,authenticated;
grant execute on function public.vv_rescue_validate_worker(text) to service_role;

-- Serialize claims; allow at most 30 total logical/attempt-counted sends per rolling day,
-- and 2 confirmations per verified account email per day. Welcome is admin approved.
create or replace function public.vv_rescue_claim_email()
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.vv_rescue_email_log%rowtype; now_at timestamptz:=clock_timestamp(); used integer;
begin
 perform pg_advisory_xact_lock(2054867292);
 update public.vv_rescue_email_log set delivery_status='needs_review',updated_at=now_at,error_code='idempotency_window_or_retry_limit'
 where delivery_status in ('sending','retry') and
 (first_attempt_at < now_at-interval '23 hours' or (attempt_count>=4 and (delivery_status='retry' or last_attempt_at<now_at-interval '5 minutes')));
 select coalesce(sum(attempt_count),0) into used from public.vv_rescue_email_log where last_attempt_at>=now_at-interval '24 hours';
 if used>=30 then return null; end if;
 select e.* into r from public.vv_rescue_email_log e
 where e.recipient is not null and e.next_attempt_at<=now_at and e.attempt_count<4
 and (e.delivery_status in ('queued','retry') or (e.delivery_status='sending' and e.last_attempt_at<now_at-interval '5 minutes'))
 and (e.first_attempt_at is null or e.first_attempt_at>=now_at-interval '23 hours')
 and (e.email_kind<>'confirmation' or e.attempt_count>0 or
  (select count(*) from public.vv_rescue_email_log prior where prior.email_kind='confirmation' and lower(prior.recipient)=lower(e.recipient) and prior.id<>e.id and prior.first_attempt_at>=now_at-interval '24 hours')<2)
 order by e.created_at,e.id limit 1 for update skip locked;
 if not found then return null; end if;
 -- Defense in depth: the row can never be used to welcome Sunny Pits again.
 if r.email_kind='welcome' and public.vv_rescue_is_sunny(r.organization_name,'') then
  update public.vv_rescue_email_log set delivery_status='suppressed',recipient=null,error_code='previously_sent',updated_at=now_at where id=r.id;
  return null;
 end if;
 update public.vv_rescue_email_log set delivery_status='sending',claim_id=gen_random_uuid(),
 attempt_count=attempt_count+1,first_attempt_at=coalesce(first_attempt_at,now_at),last_attempt_at=now_at,updated_at=now_at
 where id=r.id returning * into r;
 return jsonb_build_object('id',r.id,'claim_id',r.claim_id,'kind',r.email_kind,'organization_name',r.organization_name,'recipient',r.recipient);
end $$;
revoke all on function public.vv_rescue_claim_email() from public,anon,authenticated;
grant execute on function public.vv_rescue_claim_email() to service_role;

create or replace function public.vv_rescue_finish_email(p_id uuid,p_claim uuid,p_status text,p_provider_id text default null,p_error_code text default null)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_status not in ('sent','retry','failed','suppressed') then return false; end if;
 if p_status='sent' and (coalesce(length(p_provider_id),0) not between 1 and 200) then return false; end if;
 update public.vv_rescue_email_log set delivery_status=p_status,
 provider_message_id=case when p_status='sent' then left(p_provider_id,200) else null end,
 error_code=left(p_error_code,100),next_attempt_at=clock_timestamp()+interval '15 minutes',updated_at=clock_timestamp(),claim_id=null
 where id=p_id and claim_id=p_claim and delivery_status='sending';
 return found;
end $$;
revoke all on function public.vv_rescue_finish_email(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.vv_rescue_finish_email(uuid,uuid,text,text,text) to service_role;

create or replace function public.vv_rescue_defer_config()
returns void language sql security definer set search_path='' as $$
 update public.vv_rescue_email_log set next_attempt_at=clock_timestamp()+interval '1 hour',error_code='email_provider_not_configured',updated_at=clock_timestamp()
 where delivery_status in ('queued','retry') and next_attempt_at<=clock_timestamp()
$$;
revoke all on function public.vv_rescue_defer_config() from public,anon,authenticated;
grant execute on function public.vv_rescue_defer_config() to service_role;

-- Admin status is returned only through this explicit admin-gated RPC.
create or replace function public.vv_rescue_email_status(p_application_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.vv_admins where user_id=auth.uid()) then raise exception 'Administrator access required' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('kind',email_kind,'status',delivery_status,'reason',error_code,'updated_at',updated_at) order by created_at) from public.vv_rescue_email_log where application_id=p_application_id),'[]'::jsonb);
end $$;
revoke all on function public.vv_rescue_email_status(uuid) from public,anon,authenticated;
grant execute on function public.vv_rescue_email_status(uuid) to authenticated;
