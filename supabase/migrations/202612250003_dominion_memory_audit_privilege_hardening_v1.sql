begin;
revoke all on table public.msd_memory_audit from service_role;
grant select, insert on table public.msd_memory_audit to service_role;
commit;
