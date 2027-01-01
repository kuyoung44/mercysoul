-- MercySoul Vision Brain foundation. Local development only.
-- Hosted database changes require a separate, explicit approval.

begin;
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.workspaces (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) between 1 and 120),
 slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
 owner_user_id uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now()
);
create table public.workspace_memberships (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check (role in ('owner','admin','editor','analyst','viewer')),
 status text not null default 'active' check (status in ('active','invited','suspended')),
 created_at timestamptz not null default now(),
 unique(workspace_id,user_id)
);
create table public.brands (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 name text not null check (length(trim(name)) between 1 and 120),
 slug text not null,
 voice_guide jsonb not null default '{}'::jsonb,
 settings jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 unique(workspace_id,slug),
 unique(id,workspace_id)
);
create table public.assistant_threads (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 created_by uuid not null references auth.users(id) on delete restrict,
 title text not null default 'New conversation',
 state text not null default 'open' check (state in ('open','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict
);
create table public.assistant_messages (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.assistant_threads(id) on delete cascade,
 sender_id uuid references auth.users(id) on delete set null,
 role text not null check (role in ('user','assistant','system','tool')),
 content text not null check (length(content) <= 50000),
 model text,
 usage jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.content_assets (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 created_by uuid not null references auth.users(id) on delete restrict,
 content_type text not null check (content_type in ('post','article','email','ad','image_prompt','landing_page','other')),
 title text not null,
 body text not null default '',
 status text not null default 'draft' check (status in ('draft','review','approved','published','archived')),
 voice_version text not null default 'mercysoul-voice-v1',
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict
);
create table public.analytics_sources (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 provider text not null check (provider in ('manual','google_analytics','meta_ads','google_ads','other')),
 display_name text not null,
 external_account_ref text,
 status text not null default 'disconnected' check (status in ('disconnected','connected','paused','error')),
 config jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 unique(id,workspace_id),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict
);
create table public.analytics_events (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 source_id uuid,
 event_name text not null,
 occurred_at timestamptz not null default now(),
 event_data jsonb not null default '{}'::jsonb,
 ingested_at timestamptz not null default now(),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict,
 foreign key(source_id,workspace_id) references public.analytics_sources(id,workspace_id) on delete set null (source_id)
);
create table public.ad_metrics_daily (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 source_id uuid,
 provider text not null,
 campaign_ref text not null,
 metric_date date not null,
 impressions bigint not null default 0 check (impressions >= 0),
 clicks bigint not null default 0 check (clicks >= 0),
 spend_minor bigint not null default 0 check (spend_minor >= 0),
 conversions numeric(18,4) not null default 0 check (conversions >= 0),
 currency char(3) not null default 'NGN',
 raw_metrics jsonb not null default '{}'::jsonb,
 ingested_at timestamptz not null default now(),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict,
 unique(workspace_id,provider,campaign_ref,metric_date),
 foreign key(source_id,workspace_id) references public.analytics_sources(id,workspace_id) on delete set null (source_id)
);
create table public.opportunities (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 title text not null,
 organization text,
 opportunity_type text not null default 'other',
 location text,
 source_url text not null,
 summary text not null default '',
 eligibility jsonb not null default '{}'::jsonb,
 deadline timestamptz,
 status text not null default 'discovered' check (status in ('discovered','reviewing','eligible','ineligible','applied','closed')),
 verified_at timestamptz,
 created_at timestamptz not null default now(),
 unique(workspace_id,source_url)
);
create table public.opportunity_scans (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 started_by uuid references auth.users(id) on delete set null,
 query jsonb not null default '{}'::jsonb,
 status text not null default 'queued' check (status in ('queued','running','completed','failed')),
 results_count integer not null default 0 check (results_count >= 0),
 error_summary text,
 started_at timestamptz,
 completed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.site_scans (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid,
 target_url text not null,
 status text not null default 'queued' check (status in ('queued','running','completed','failed')),
 score numeric(5,2) check (score between 0 and 100),
 findings jsonb not null default '[]'::jsonb,
 scanned_at timestamptz,
 created_at timestamptz not null default now(),
 foreign key(brand_id,workspace_id) references public.brands(id,workspace_id) on delete restrict
);
create table public.payments (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete restrict,
 user_id uuid references auth.users(id) on delete set null,
 provider text not null default 'paystack' check (provider = 'paystack'),
 provider_reference text not null unique,
 provider_event_id text unique,
 amount_minor bigint not null check (amount_minor > 0),
 currency char(3) not null default 'NGN',
 status text not null default 'pending' check (status in ('pending','success','failed','abandoned','refunded')),
 paid_at timestamptz,
 verified_at timestamptz,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.subscriptions (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete restrict,
 user_id uuid references auth.users(id) on delete set null,
 provider text not null default 'paystack' check (provider = 'paystack'),
 provider_customer_code text,
 provider_subscription_code text unique,
 plan_code text not null,
 status text not null default 'pending' check (status in ('pending','active','past_due','cancelled','non_renewing','expired')),
 current_period_start timestamptz,
 current_period_end timestamptz,
 cancel_at_period_end boolean not null default false,
 verified_at timestamptz,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.audit_events (
 id bigint generated always as identity primary key,
 workspace_id uuid references public.workspaces(id) on delete set null,
 actor_id uuid references auth.users(id) on delete set null,
 action text not null,
 resource_type text not null,
 resource_id text,
 outcome text not null check (outcome in ('allowed','denied','completed','failed')),
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.briefings (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 recipient_user_id uuid not null references auth.users(id) on delete cascade,
 briefing_date date not null default current_date,
 content jsonb not null default '{}'::jsonb,
 delivery_channel text not null default 'in_app' check (delivery_channel in ('in_app','email')),
 delivery_status text not null default 'queued' check (delivery_status in ('queued','sent','failed','skipped')),
 delivered_at timestamptz,
 created_at timestamptz not null default now(),
 unique(workspace_id,recipient_user_id,briefing_date,delivery_channel)
);

create index workspace_memberships_user_idx on public.workspace_memberships(user_id,status);
create index brands_workspace_idx on public.brands(workspace_id);
create index assistant_threads_creator_idx on public.assistant_threads(created_by,updated_at desc);
create index assistant_messages_thread_idx on public.assistant_messages(thread_id,created_at);
create index analytics_events_workspace_time_idx on public.analytics_events(workspace_id,occurred_at desc);
create index ad_metrics_workspace_date_idx on public.ad_metrics_daily(workspace_id,metric_date desc);
create index opportunities_deadline_idx on public.opportunities(workspace_id,deadline);
create index site_scans_workspace_time_idx on public.site_scans(workspace_id,created_at desc);
create index payments_workspace_time_idx on public.payments(workspace_id,created_at desc);
create index subscriptions_workspace_idx on public.subscriptions(workspace_id,status);
create index audit_events_workspace_time_idx on public.audit_events(workspace_id,created_at desc);
create index briefings_recipient_date_idx on public.briefings(recipient_user_id,briefing_date desc);

create or replace function private.has_workspace_role(p_workspace_id uuid,p_roles text[])
returns boolean language sql stable security definer set search_path = ''
as $$
 select (select auth.uid()) is not null and exists (
  select 1 from public.workspace_memberships m
  where m.workspace_id=p_workspace_id and m.user_id=(select auth.uid())
    and m.status='active' and m.role=any(p_roles)
 );
$$;
revoke all on function private.has_workspace_role(uuid,text[]) from public,anon;
grant execute on function private.has_workspace_role(uuid,text[]) to authenticated;

alter table public.workspaces enable row level security;
alter table public.workspace_memberships enable row level security;
alter table public.brands enable row level security;
alter table public.assistant_threads enable row level security;
alter table public.assistant_messages enable row level security;
alter table public.content_assets enable row level security;
alter table public.analytics_sources enable row level security;
alter table public.analytics_events enable row level security;
alter table public.ad_metrics_daily enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_scans enable row level security;
alter table public.site_scans enable row level security;
alter table public.payments enable row level security;
alter table public.subscriptions enable row level security;
alter table public.audit_events enable row level security;
alter table public.briefings enable row level security;

create policy workspace_read_member on public.workspaces for select to authenticated
using (owner_user_id=(select auth.uid()) or (select private.has_workspace_role(id,array['owner','admin','editor','analyst','viewer'])));
create policy workspace_create_owner on public.workspaces for insert to authenticated
with check (owner_user_id=(select auth.uid()));
create policy workspace_delete_owner on public.workspaces for delete to authenticated
using ((select private.has_workspace_role(id,array['owner'])));
create policy membership_read_self_or_owner on public.workspace_memberships for select to authenticated
using (user_id=(select auth.uid()) or (select private.has_workspace_role(workspace_id,array['owner'])));
create policy membership_bootstrap_or_owner_invite on public.workspace_memberships for insert to authenticated
with check (
 (user_id=(select auth.uid()) and role='owner' and exists (
  select 1 from public.workspaces w where w.id=workspace_id and w.owner_user_id=(select auth.uid())
 ))
 or ((select private.has_workspace_role(workspace_id,array['owner'])) and role in ('admin','editor','analyst','viewer'))
);
create policy membership_remove_non_owner on public.workspace_memberships for delete to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner'])) and role <> 'owner');

create policy brands_read_member on public.brands for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy brands_insert_editor on public.brands for insert to authenticated
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy brands_update_editor on public.brands for update to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])))
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy brands_delete_admin on public.brands for delete to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin'])));

create policy threads_read_creator on public.assistant_threads for select to authenticated
using (created_by=(select auth.uid()) and (select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy threads_insert_creator on public.assistant_threads for insert to authenticated
with check (created_by=(select auth.uid()) and (select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy threads_update_creator on public.assistant_threads for update to authenticated
using (created_by=(select auth.uid())) with check (created_by=(select auth.uid()));
create policy threads_delete_creator on public.assistant_threads for delete to authenticated
using (created_by=(select auth.uid()));
create policy messages_read_thread_owner on public.assistant_messages for select to authenticated
using (exists (select 1 from public.assistant_threads t where t.id=thread_id and t.created_by=(select auth.uid())));
create policy messages_insert_thread_owner on public.assistant_messages for insert to authenticated
with check (sender_id=(select auth.uid()) and role='user' and exists (
 select 1 from public.assistant_threads t where t.id=thread_id and t.created_by=(select auth.uid())
));

create policy content_read_member on public.content_assets for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy content_insert_editor on public.content_assets for insert to authenticated
with check (created_by=(select auth.uid()) and (select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy content_update_editor on public.content_assets for update to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])))
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy content_delete_admin on public.content_assets for delete to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin'])));

create policy analytics_sources_read_analyst on public.analytics_sources for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','analyst'])));
create policy analytics_sources_manage_admin on public.analytics_sources for all to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin'])))
with check ((select private.has_workspace_role(workspace_id,array['owner','admin'])));
create policy analytics_events_read_analyst on public.analytics_events for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','analyst'])));
create policy analytics_events_insert_member on public.analytics_events for insert to authenticated
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst'])));
create policy ad_metrics_read_analyst on public.ad_metrics_daily for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','analyst'])));

create policy opportunities_read_member on public.opportunities for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy opportunities_manage_editor on public.opportunities for all to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])))
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy opportunity_scans_read_member on public.opportunity_scans for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy opportunity_scans_create_editor on public.opportunity_scans for insert to authenticated
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));
create policy site_scans_read_member on public.site_scans for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','editor','analyst','viewer'])));
create policy site_scans_create_editor on public.site_scans for insert to authenticated
with check ((select private.has_workspace_role(workspace_id,array['owner','admin','editor'])));

create policy payments_read_finance on public.payments for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','analyst'])));
create policy subscriptions_read_finance on public.subscriptions for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin','analyst'])));
create policy audit_read_admin on public.audit_events for select to authenticated
using ((select private.has_workspace_role(workspace_id,array['owner','admin'])));
create policy briefings_read_recipient_or_admin on public.briefings for select to authenticated
using (recipient_user_id=(select auth.uid()) or (select private.has_workspace_role(workspace_id,array['owner','admin'])));

revoke all on
 public.workspaces,public.workspace_memberships,public.brands,public.assistant_threads,
 public.assistant_messages,public.content_assets,public.analytics_sources,public.analytics_events,
 public.ad_metrics_daily,public.opportunities,public.opportunity_scans,public.site_scans,
 public.payments,public.subscriptions,public.audit_events,public.briefings
from public,anon;
grant select,insert,update,delete on
 public.workspaces,public.workspace_memberships,public.brands,public.assistant_threads,
 public.assistant_messages,public.content_assets,public.analytics_sources,public.analytics_events,
 public.ad_metrics_daily,public.opportunities,public.opportunity_scans,public.site_scans,
 public.payments,public.subscriptions,public.audit_events,public.briefings
to authenticated;
grant all on
 public.workspaces,public.workspace_memberships,public.brands,public.assistant_threads,
 public.assistant_messages,public.content_assets,public.analytics_sources,public.analytics_events,
 public.ad_metrics_daily,public.opportunities,public.opportunity_scans,public.site_scans,
 public.payments,public.subscriptions,public.audit_events,public.briefings
to service_role;
revoke all on sequence public.audit_events_id_seq from public,anon;
grant usage,select on sequence public.audit_events_id_seq to authenticated,service_role;
commit;
