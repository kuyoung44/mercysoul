-- Structural assertions for the Vision Brain foundation.
-- Run after applying the migration to a disposable local database.
-- These do not replace dynamic two-user RLS integration tests.

do $$
declare
 expected text[] := array['workspaces','workspace_memberships','brands','assistant_threads',
 'assistant_messages','content_assets','analytics_sources','analytics_events','ad_metrics_daily',
 'opportunities','opportunity_scans','site_scans','payments','subscriptions','audit_events','briefings'];
 t text;
begin
 foreach t in array expected loop
  if to_regclass(format('public.%I',t)) is null then
   raise exception 'Missing expected table: %',t;
  end if;
  if not exists(select 1 from pg_class c where c.oid=to_regclass(format('public.%I',t)) and c.relrowsecurity) then
   raise exception 'RLS is not enabled on public.%',t;
  end if;
  if not exists(select 1 from pg_policies p where p.schemaname='public' and p.tablename=t) then
   raise exception 'No RLS policy exists on public.%',t;
  end if;
 end loop;
 if has_function_privilege('anon','private.has_workspace_role(uuid,text[])','EXECUTE') then
  raise exception 'anon must not execute private.has_workspace_role';
 end if;
 if not has_function_privilege('authenticated','private.has_workspace_role(uuid,text[])','EXECUTE') then
  raise exception 'authenticated must execute private.has_workspace_role';
 end if;
end;
$$;

select schemaname,tablename,rowsecurity
from pg_tables
where schemaname='public' and tablename in (
 'workspaces','workspace_memberships','brands','assistant_threads','assistant_messages',
 'content_assets','analytics_sources','analytics_events','ad_metrics_daily','opportunities',
 'opportunity_scans','site_scans','payments','subscriptions','audit_events','briefings'
)
order by tablename;
