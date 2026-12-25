-- Revoke inherited/default grants before applying the narrow Memory API role grants.
-- Separate repair migration for environments where v1 was already applied.
begin;
revoke all on table public.msd_memory_records_v1 from authenticated;
revoke all on table public.msd_memory_provider_consents from authenticated;
revoke all on table public.msd_memory_audit from authenticated;
grant select, insert, update, delete on table public.msd_memory_records_v1 to authenticated;
grant select, insert, update on table public.msd_memory_provider_consents to authenticated;
grant select on table public.msd_memory_audit to authenticated;
commit;
