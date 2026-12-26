-- Avoid placing a reusable Vault credential in pg_net's request queue. Each
-- scheduled request gets a short-lived, HMAC-signed, single-use ticket.
create table if not exists public.vv_rescue_worker_nonces(
 nonce text primary key check(nonce ~ '^[0-9a-f]{32}$'),
 used_at timestamptz not null default now()
);
alter table public.vv_rescue_worker_nonces enable row level security;
revoke all on public.vv_rescue_worker_nonces from public,anon,authenticated;
do $$ declare v_id uuid; begin
 select id into v_id from vault.secrets where name='vv_rescue_worker_v1';
 if v_id is null then raise exception 'Rescue Vault credential missing'; end if;
 perform vault.update_secret(v_id,replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-',''));
end $$;
create or replace function public.vv_rescue_make_worker_ticket()
returns text language plpgsql security definer set search_path='' as $$
declare secret_value text; signable text; sign_value text;
begin
 select decrypted_secret into secret_value from vault.decrypted_secrets where name='vv_rescue_worker_v1';
 if length(secret_value) is distinct from 64 then return null; end if;
 signable:=floor(extract(epoch from clock_timestamp()))::bigint::text||':'||replace(gen_random_uuid()::text,'-','');
 sign_value:=encode(extensions.hmac(convert_to(signable,'UTF8'),convert_to(secret_value,'UTF8'),'sha256'),'hex');
 return signable||':'||sign_value;
end $$;
revoke all on function public.vv_rescue_make_worker_ticket() from public,anon,authenticated,service_role;
create or replace function public.vv_rescue_validate_worker(p_token text)
returns boolean language plpgsql security definer set search_path='' as $$
declare parts text[]; secret_value text; current_epoch bigint:=floor(extract(epoch from clock_timestamp()))::bigint; ts bigint; expected text;
begin
 if p_token is null or p_token !~ '^[0-9]{10}:[0-9a-f]{32}:[0-9a-f]{64}$' then return false; end if;
 parts:=string_to_array(p_token,':'); ts:=parts[1]::bigint;
 if ts<current_epoch-120 or ts>current_epoch+15 then return false; end if;
 select decrypted_secret into secret_value from vault.decrypted_secrets where name='vv_rescue_worker_v1';
 if length(secret_value) is distinct from 64 then return false; end if;
 expected:=encode(extensions.hmac(convert_to(parts[1]||':'||parts[2],'UTF8'),convert_to(secret_value,'UTF8'),'sha256'),'hex');
 if expected is distinct from parts[3] then return false; end if;
 delete from public.vv_rescue_worker_nonces where used_at<clock_timestamp()-interval '10 minutes';
 insert into public.vv_rescue_worker_nonces(nonce) values(parts[2]) on conflict do nothing;
 return found;
end $$;
revoke all on function public.vv_rescue_validate_worker(text) from public,anon,authenticated;
grant execute on function public.vv_rescue_validate_worker(text) to service_role;
create or replace function public.vv_rescue_dispatch_due()
returns bigint language plpgsql security definer set search_path='' as $$
declare ticket text; request_id bigint;
begin
 if not exists(select 1 from public.vv_rescue_email_log e
  where e.recipient is not null and e.next_attempt_at<=now()
  and (e.delivery_status in ('queued','retry') or (e.delivery_status='sending' and e.last_attempt_at<now()-interval '5 minutes'))
  and (e.email_kind<>'confirmation' or e.attempt_count>0 or
   (select count(*) from public.vv_rescue_email_log prior where prior.email_kind='confirmation' and lower(prior.recipient)=lower(e.recipient) and prior.id<>e.id and prior.first_attempt_at>=now()-interval '24 hours')<2)
 ) then return null; end if;
 if (select coalesce(sum(attempt_count),0) from public.vv_rescue_email_log where last_attempt_at>=now()-interval '24 hours')>=30 then return null; end if;
 ticket:=public.vv_rescue_make_worker_ticket(); if ticket is null then return null; end if;
 select net.http_post(url:='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-rescue-email-v1',
   headers:=jsonb_build_object('Content-Type','application/json','x-vv-rescue-worker',ticket),body:='{}'::jsonb,timeout_milliseconds:=60000)
 into request_id;
 return request_id;
end $$;
revoke all on function public.vv_rescue_dispatch_due() from public,anon,authenticated,service_role;

-- Enable scheduling only after the signed-ticket worker has been deployed and tested.
