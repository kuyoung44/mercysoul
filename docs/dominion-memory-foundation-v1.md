# Dominion Memory Foundation v1 — staging implementation

## Status
- Contract: MSD-MEM-001 v1.0.0 remains frozen and unchanged.
- Storage: additive staging schema in migrations `202612250001` through `202612250003` (foundation, authenticated-grant hardening, service-role audit hardening).
- Legacy table: `ms_agent_memories` is not altered.
- Provider connection: CLOSED.
- Production migration/deployment: NOT AUTHORIZED by this change.

## Data model
- `msd_memory_records_v1`: canonical v1 memory fields mapped to typed database columns.
- `msd_memory_provider_consents`: owner-controlled provider scopes, expiry and revocation.
- `msd_memory_audit`: owner-readable, service-written, append-only access and lifecycle evidence.

## Security boundary
- RLS is enabled on all three tables.
- Authenticated users can access only rows whose `owner_id = auth.uid()`.
- Update policies include both `USING` and `WITH CHECK`.
- Anonymous access is revoked.
- Providers receive no direct table grants.
- Provider handoff must be performed by a server-side adapter that rechecks owner, workspace, allowlist, classification, active consent, scope, expiry and revocation on every request.
- Audit updates and deletes are rejected by a database trigger; the service role has SELECT + INSERT only.
- No service-role key or provider credential may be placed in browser code.

## Workspace isolation
The schema stores `workspace_id` separately from `owner_id`. RLS guarantees owner isolation. A server-side memory service must additionally require an exact workspace match (including null-vs-non-null mismatch) before returning or exporting a record. This migration does not claim that workspace-level enforcement has been completed in an application runtime.

## Recovery and retention
- Database backup/restore is a platform-level operational control and is not configured or proven by this migration.
- No automatic export to Dropbox/Drive is enabled.
- Retention and deletion workflows must write audit evidence and verify recovery requirements before destructive changes.
- Archived and deleted lifecycle states are excluded from provider retrieval by the future service adapter.

## Verified in dedicated staging project
- All three tables exist and have RLS enabled.
- `anon` has no SELECT privilege on the three tables.
- Authenticated grants are limited to owner RLS-backed memory CRUD, consent SELECT/INSERT/UPDATE, and audit SELECT only.
- Service-role audit grants are limited to SELECT/INSERT; UPDATE/DELETE privileges are revoked.
- Audit no-UPDATE/no-DELETE triggers are present.
- Supabase security issue scan returned no findings (security check complete).
- Migration history records all three staging migrations.

## Verification checklist
1. Confirm the three tables exist in the dedicated staging Supabase project.
2. Confirm RLS is enabled and anonymous grants are absent.
3. Confirm policies bind every operation to `auth.uid()`.
4. Test two synthetic authenticated users: cross-owner reads/writes must affect zero rows or fail.
5. Test owner update with an attempted `owner_id` reassignment; it must fail.
6. Confirm audit INSERT is service-only and UPDATE/DELETE are rejected.
7. Confirm provider-facing endpoints are not exposed until the runtime integration tests pass.
8. Run Supabase security issues/advisors after the migration.
9. Verify a staging backup and restore before declaring continuity complete.

A successful migration is only the database foundation. It is not evidence of provider interoperability, cross-device application sync, or disaster-recovery readiness.
