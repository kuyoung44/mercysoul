-- MercySoul Dominion Memory Foundation v1
-- Additive, isolated schema for staging validation. Does not alter legacy ms_agent_memories.
-- Provider adapters remain disabled until runtime integration tests and founder review pass.

begin;

create table if not exists public.msd_memory_records_v1 (
  memory_id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid,
  schema_version text not null default '1.0' check (schema_version = '1.0'),
  category text not null check (category in (
    'identity','preferences','constitution','projects','technical',
    'decisions','relationships','opportunities','knowledge','session_context'
  )),
  key text not null check (char_length(key) between 1 and 160),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  source_type text not null check (source_type in (
    'founder_approved','conversation','system_generated','external_source','imported'
  )),
  source_reference text,
  verification_status text not null default 'unverified' check (verification_status in (
    'verified','unverified','disputed','superseded'
  )),
  verified_at timestamptz,
  access_classification text not null default 'internal' check (access_classification in (
    'public','internal','confidential','restricted'
  )),
  allowed_consumers text[] not null default '{}',
  lifecycle_status text not null default 'active' check (lifecycle_status in (
    'active','archived','deleted'
  )),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, workspace_id, category, key)
);

create index if not exists msd_memory_records_owner_workspace_idx
  on public.msd_memory_records_v1 (owner_id, workspace_id, updated_at desc);
create index if not exists msd_memory_records_active_idx
  on public.msd_memory_records_v1 (owner_id, lifecycle_status, category)
  where lifecycle_status = 'active';

create table if not exists public.msd_memory_provider_consents (
  consent_id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid,
  consumer_id text not null check (char_length(consumer_id) between 1 and 120),
  scopes text[] not null check (cardinality(scopes) > 0),
  consent_version text not null default '1.0',
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  check (expires_at is null or expires_at > granted_at)
);

create index if not exists msd_memory_consents_owner_idx
  on public.msd_memory_provider_consents (owner_id, workspace_id, consumer_id);
create index if not exists msd_memory_consents_active_idx
  on public.msd_memory_provider_consents (owner_id, consumer_id, expires_at)
  where revoked_at is null;

create table if not exists public.msd_memory_audit (
  audit_id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid,
  memory_id uuid,
  consent_id uuid,
  actor_type text not null check (actor_type in ('owner','memory_service','provider','system')),
  actor_id text,
  consumer_id text,
  operation text not null check (operation in (
    'read','write','update','archive','delete','provider_handoff',
    'consent_granted','consent_revoked','export','restore'
  )),
  outcome text not null check (outcome in ('allowed','denied','completed','failed')),
  reason_code text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  occurred_at timestamptz not null default now()
);

create index if not exists msd_memory_audit_owner_time_idx
  on public.msd_memory_audit (owner_id, occurred_at desc);
create index if not exists msd_memory_audit_memory_idx
  on public.msd_memory_audit (memory_id, occurred_at desc);

alter table public.msd_memory_records_v1 enable row level security;
alter table public.msd_memory_provider_consents enable row level security;
alter table public.msd_memory_audit enable row level security;

drop policy if exists msd_memory_records_owner_select on public.msd_memory_records_v1;
drop policy if exists msd_memory_records_owner_insert on public.msd_memory_records_v1;
drop policy if exists msd_memory_records_owner_update on public.msd_memory_records_v1;
drop policy if exists msd_memory_records_owner_delete on public.msd_memory_records_v1;
create policy msd_memory_records_owner_select on public.msd_memory_records_v1
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy msd_memory_records_owner_insert on public.msd_memory_records_v1
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy msd_memory_records_owner_update on public.msd_memory_records_v1
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy msd_memory_records_owner_delete on public.msd_memory_records_v1
  for delete to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists msd_memory_consents_owner_select on public.msd_memory_provider_consents;
drop policy if exists msd_memory_consents_owner_insert on public.msd_memory_provider_consents;
drop policy if exists msd_memory_consents_owner_update on public.msd_memory_provider_consents;
create policy msd_memory_consents_owner_select on public.msd_memory_provider_consents
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy msd_memory_consents_owner_insert on public.msd_memory_provider_consents
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy msd_memory_consents_owner_update on public.msd_memory_provider_consents
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists msd_memory_audit_owner_select on public.msd_memory_audit;
create policy msd_memory_audit_owner_select on public.msd_memory_audit
  for select to authenticated using ((select auth.uid()) = owner_id);

revoke all on table public.msd_memory_records_v1 from public, anon;
revoke all on table public.msd_memory_provider_consents from public, anon;
revoke all on table public.msd_memory_audit from public, anon;
grant select, insert, update, delete on table public.msd_memory_records_v1 to authenticated;
grant select, insert, update on table public.msd_memory_provider_consents to authenticated;
grant select on table public.msd_memory_audit to authenticated;
grant all on table public.msd_memory_records_v1 to service_role;
grant all on table public.msd_memory_provider_consents to service_role;
grant select, insert on table public.msd_memory_audit to service_role;

create or replace function public.msd_memory_audit_reject_mutation()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $function$
begin
  raise exception 'Memory audit records are append-only'
    using errcode = '55000';
end;
$function$;

revoke all on function public.msd_memory_audit_reject_mutation() from public, anon, authenticated;
drop trigger if exists msd_memory_audit_no_update on public.msd_memory_audit;
drop trigger if exists msd_memory_audit_no_delete on public.msd_memory_audit;
create trigger msd_memory_audit_no_update
  before update on public.msd_memory_audit
  for each row execute function public.msd_memory_audit_reject_mutation();
create trigger msd_memory_audit_no_delete
  before delete on public.msd_memory_audit
  for each row execute function public.msd_memory_audit_reject_mutation();

commit;
