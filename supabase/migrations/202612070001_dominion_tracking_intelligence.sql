-- Dominion Tracking Intelligence v1
-- Apply manually after reviewing the target Supabase project and backup policy.
create table if not exists public.mercysoul_tracking_events (
  event_id uuid primary key,
  event_type text not null check (event_type in (
    'page_view', 'lead_created', 'checkout_started', 'purchase_completed',
    'task_started', 'task_completed', 'deployment_succeeded', 'deployment_failed',
    'test_run', 'security_alert', 'asset_registered', 'customer_feedback'
  )),
  source text not null default 'dominion-web',
  occurred_at timestamptz not null default now(),
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists mercysoul_tracking_events_occurred_at_idx
  on public.mercysoul_tracking_events (occurred_at desc);
create index if not exists mercysoul_tracking_events_type_time_idx
  on public.mercysoul_tracking_events (event_type, occurred_at desc);

alter table public.mercysoul_tracking_events enable row level security;
revoke all on public.mercysoul_tracking_events from anon, authenticated;
grant select, insert on public.mercysoul_tracking_events to service_role;
