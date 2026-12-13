-- MercySoul Dominion portfolio commerce tables.
-- Apply only to the MercySoul-os project after reviewing the target.
-- Browser roles receive no table access. Service-role credentials stay server-side.

create table if not exists public.mercysoul_leads (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(name) between 2 and 100),
 email text not null check(char_length(email)<=180),
 company text check(company is null or char_length(company)<=120),
 service_interest text not null check(char_length(service_interest) between 2 and 80),
 budget text check(budget is null or char_length(budget)<=80),
 message text not null check(char_length(message) between 10 and 3000),
 status text not null default 'new' check(status in('new','in_progress','closed')),
 created_at timestamptz not null default now()
);
create table if not exists public.mercysoul_orders (
 id uuid primary key default gen_random_uuid(),
 reference text not null unique,
 service_id text not null check(char_length(service_id)<=40),
 service_name text not null check(char_length(service_name)<=120),
 customer_name text not null check(char_length(customer_name) between 2 and 100),
 customer_email text not null check(char_length(customer_email)<=180),
 amount_ngn integer not null check(amount_ngn>0),
 amount_kobo integer not null check(amount_kobo=amount_ngn*100),
 currency text not null default 'NGN' check(currency='NGN'),
 status text not null default 'pending' check(status in('pending','paid','failed','refunded')),
 paystack_access_code text,
 paystack_transaction_id text,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 paid_at timestamptz
);
create index if not exists mercysoul_leads_created_at_idx on public.mercysoul_leads(created_at desc);
create index if not exists mercysoul_orders_created_at_idx on public.mercysoul_orders(created_at desc);
create index if not exists mercysoul_orders_status_idx on public.mercysoul_orders(status,created_at desc);
alter table public.mercysoul_leads enable row level security;
alter table public.mercysoul_orders enable row level security;
revoke all on table public.mercysoul_leads from public,anon,authenticated;
revoke all on table public.mercysoul_orders from public,anon,authenticated;
grant all on table public.mercysoul_leads to service_role;
grant all on table public.mercysoul_orders to service_role;