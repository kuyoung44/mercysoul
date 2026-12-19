-- Reproduce the protected background-worker RPC prerequisites in staging.
-- Both tables are private to service_role; no anon/authenticated policies are intended.

create table if not exists public.mercysoul_worker_heartbeats (
  worker_name text primary key,
  status text not null default 'online' check (status in ('online','degraded','offline')),
  last_seen_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.mercysoul_audit_queue (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  stage text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued'
    check (status in ('queued','processing','completed','failed','blocked')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  completed_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists mercysoul_audit_queue_ready_idx
  on public.mercysoul_audit_queue (status, available_at, created_at);

alter table public.mercysoul_worker_heartbeats enable row level security;
alter table public.mercysoul_audit_queue enable row level security;

revoke all on table public.mercysoul_worker_heartbeats from public, anon, authenticated;
revoke all on table public.mercysoul_audit_queue from public, anon, authenticated;
grant all on table public.mercysoul_worker_heartbeats to service_role;
grant all on table public.mercysoul_audit_queue to service_role;

create or replace function public.mercysoul_heartbeat(
  p_worker_name text,
  p_metadata jsonb default '{}'::jsonb
) returns void
language plpgsql
security definer
set search_path = public
as $function$
begin
  if p_worker_name is null or length(trim(p_worker_name)) = 0 then
    raise exception 'worker name required' using errcode = '22023';
  end if;
  insert into public.mercysoul_worker_heartbeats(worker_name,status,last_seen_at,metadata)
  values (p_worker_name,'online',now(),coalesce(p_metadata,'{}'::jsonb))
  on conflict (worker_name) do update set
    status='online', last_seen_at=now(), metadata=excluded.metadata;
end;
$function$;

create or replace function public.mercysoul_claim_audit_batch(
  p_worker_name text,
  p_limit integer default 10
) returns setof public.mercysoul_audit_queue
language plpgsql
security invoker
set search_path = public, pg_temp
as $function$
begin
  if p_worker_name is null or length(trim(p_worker_name)) = 0 then
    raise exception 'worker name required' using errcode = '22023';
  end if;
  return query
  with candidates as (
    select id
    from public.mercysoul_audit_queue
    where status='queued' and available_at <= now()
    order by created_at
    for update skip locked
    limit greatest(1, least(coalesce(p_limit,10),100))
  )
  update public.mercysoul_audit_queue q
  set status='processing', attempts=attempts+1,
      locked_at=now(), locked_by=p_worker_name
  from candidates
  where q.id=candidates.id
  returning q.*;
end;
$function$;

revoke all on function public.mercysoul_heartbeat(text,jsonb) from public, anon, authenticated;
revoke all on function public.mercysoul_claim_audit_batch(text,integer) from public, anon, authenticated;
grant execute on function public.mercysoul_heartbeat(text,jsonb) to service_role;
grant execute on function public.mercysoul_claim_audit_batch(text,integer) to service_role;
