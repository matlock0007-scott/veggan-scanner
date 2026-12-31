-- Applied in Supabase on 2026-12-31; reference migration, do not rerun on an already migrated database.

create table vv_screen_private.import_hold (
 source text not null check(source in ('vv_bulk_off','vv_bulk_usda','vv_alternative_catalog')),
 code text not null, country text not null,
 payload jsonb not null,
 evidence_hash text not null check(length(evidence_hash)=32),
 screen_version text, screen_status text check(screen_status in ('Vegan','Not Vegan','Needs Verification')),
 screen_reasons jsonb, screen_warnings jsonb, screened_at timestamptz,
 queued_at timestamptz not null default now(),
 primary key(source,code,country)
);
alter table vv_screen_private.import_hold enable row level security;
revoke all on vv_screen_private.import_hold from PUBLIC, anon, authenticated;
grant usage on schema vv_screen_private to service_role;
grant select,insert,update,delete on vv_screen_private.import_hold to service_role;
create function vv_screen_private.hold_unclassified_bulk_insert() returns trigger
language plpgsql security invoker set search_path='' as $$
declare p jsonb:=to_jsonb(NEW); h text;
begin
 if TG_TABLE_NAME='vv_alternative_catalog' then
   h:=md5(jsonb_build_array(p->'code',p->'country',p->'name',p->'brand',p->'category',p->'ingredients',p->'url')::text);
 else
   h:=md5(jsonb_build_array(p->'code',p->'country',p->'name',p->'brand',p->'category',p->'ingredients',p->'url',p->'product_type',p->'label_language',p->'source_date')::text);
 end if;
 if NEW.screen_status in ('Vegan','Not Vegan') and NEW.screen_version ~ '^[a-f0-9]{16}-catalog-v[0-9]+$'
    and NEW.screen_evidence_hash=h and NEW.screened_at is not null
    and nullif(btrim(NEW.ingredients),'') is not null and jsonb_typeof(NEW.screen_reasons)='array'
    and jsonb_array_length(NEW.screen_reasons)>0 then
   return NEW;
 end if;
 -- Unclassified evidence is preserved, not published. Repeated unchanged
 -- imports do not reset a completed held review.
 insert into vv_screen_private.import_hold as held(source,code,country,payload,evidence_hash)
 values(TG_TABLE_NAME,NEW.code,NEW.country,p,h)
 on conflict(source,code,country) do update set payload=excluded.payload,evidence_hash=excluded.evidence_hash,
   screen_version=null,screen_status=null,screen_reasons=null,screen_warnings=null,screened_at=null
 where held.evidence_hash is distinct from excluded.evidence_hash;
 return null;
end $$;
revoke all on function vv_screen_private.hold_unclassified_bulk_insert() from PUBLIC,anon,authenticated;
grant execute on function vv_screen_private.hold_unclassified_bulk_insert() to service_role;
create trigger zz_vv_bulk_intake_gate before insert on public.vv_bulk_off for each row execute function vv_screen_private.hold_unclassified_bulk_insert();
create trigger zz_vv_bulk_intake_gate before insert on public.vv_bulk_usda for each row execute function vv_screen_private.hold_unclassified_bulk_insert();
create trigger zz_vv_bulk_intake_gate before insert on public.vv_alternative_catalog for each row execute function vv_screen_private.hold_unclassified_bulk_insert();
