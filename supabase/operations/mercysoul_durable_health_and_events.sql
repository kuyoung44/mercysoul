-- MercySoul OS durable event storage and write/read health probe.
-- Apply only to the MercySoul-os Supabase project.
-- These tables are backend-only: RLS is enabled and no anon/authenticated policies are created.

create table if not exists public.mercysoul_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  request_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists mercysoul_events_created_at_idx
  on public.mercysoul_events (created_at desc);

create table if not exists public.mercysoul_health_probes (
  probe_key text primary key,
  probe_id uuid not null,
  checked_at timestamptz not null default now(),
  app_release text not null default 'unknown'
);

alter table public.mercysoul_events enable row level security;
alter table public.mercysoul_health_probes enable row level security;

revoke all on table public.mercysoul_events from public, anon, authenticated;
revoke all on table public.mercysoul_health_probes from public, anon, authenticated;
revoke all on table public.mercysoul_events from service_role;
revoke all on table public.mercysoul_health_probes from service_role;
grant select, insert on table public.mercysoul_events to service_role;
grant select, insert, update on table public.mercysoul_health_probes to service_role;

-- No RLS policies are intentionally created. The server-side service_role
-- is the only application role granted access and must never reach a browser.
