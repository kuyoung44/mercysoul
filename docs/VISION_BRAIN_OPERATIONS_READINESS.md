# MercySoul Vision Brain: Production Operations Readiness

This checklist separates verified observations from planned remediation. It is not permission to change production.

## Current verified infrastructure observations

- Supabase project `MercySoul-os` is reported `ACTIVE_HEALTHY`.
- The live database lists 87 public tables; all returned tables have RLS enabled.
- Supabase security/health issues currently include a critical Edge Function error-rate alert: `mercysoul-background` returned HTTP 500 for 100% of 10 requests across two consecutive five-minute windows.
- The deployed `mercysoul-background` Edge Function has `verify_jwt=false`, uses the service-role key, and calls `mercysoul_heartbeat` and `mercysoul_claim_audit_batch`. Its unauthenticated invocation boundary must be reviewed before this worker is trusted.
- The live `pg_cron` job invokes the function every 30 seconds and sends only a content-type header—no bearer token or worker secret. The cron job reports successful HTTP request submission, while the Edge Function itself returns HTTP 500. The exact cause is not established; inspect function environment-secret presence and RPC error details before changing it.
- The database catalog currently grants EXECUTE on `mercysoul_claim_audit_batch(text, integer)` to `anon` and `authenticated`, as well as `service_role`. Review and revoke public-role grants if they are not needed.
- Supabase also reports two SECURITY DEFINER functions (`public.is_admin()` and `public.is_staff()`) executable by the authenticated role. Confirm whether that exposure is intentional and restrict grants if not.
- Supabase reports 30 RLS-enabled tables with no policies. This normally means API roles are denied by default, but confirm that each table is intentionally service-role-only and that no application flow expects direct authenticated access.
- Additional linter findings include 46 multiple-permissive-policy warnings, 11 RLS initialization-plan warnings, and 48 unindexed foreign keys.
- The current PR proposes writing pre-execution audit events to the existing `mercysoul_governance_audit_events` table and blocking provider execution unless that write is confirmed. Post-execution verification/audit writes remain best-effort, so end-to-end durable audit is not yet verified.
- Backup/PITR configuration and a successful restore drill have not been verified in this review.

## Immediate remediation priorities

### P0 — worker availability and access control
- Identify why `mercysoul-background` returns 500. Request logs show repeated HTTP 500 responses; runtime logs show boot/shutdown but no useful application error detail. Inspect function logs and confirm required environment variables and RPC permissions.
- Secure the function invocation. Prefer JWT verification or a dedicated, rotated worker secret checked by the function. Update the scheduled caller and test it before changing the deployed function.
- Confirm that `mercysoul_claim_audit_batch` is not executable by `anon` or `authenticated` unless that is explicitly intended. The current database catalog reports those grants.
- Add a failure alert and a runbook; stop repeated failing scheduled invocations until the failure is understood.

### P1 — approval and execution security
- Keep the server-side admin token private and rotate it if exposure is suspected.
- Replace caller-supplied approver labels with authenticated, independently issued, expiring, single-use approval records.
- Re-check provider permissions, exact target, scope, and idempotency immediately before each external mutation.
- Deny by default when the approval service or permission check is unavailable.
- Test negative paths for deployment, email, database, payment, and publishing actions.

### P1 — durable state and audit
- Make required audit writes fail closed for consequential operations; do not swallow persistence errors.
- Use a durable audit table with least-privilege write access, immutable event IDs, request IDs, actor identity, decision, scope, approval reference, and verification outcome.
- Define retention, export, recovery, and tamper-evidence policies.
- Test restore from backup before relying on the data store for business continuity.

### P2 — observability and cost
- Track request volume, provider success/failure, timeout rate, p50/p95 latency, token usage, estimated cost, Guardian denials, approval outcomes, and execution verification.
- Use structured, redacted logs. Never log API keys, bearer tokens, full personal prompts, or sensitive attachments.
- Set provider budgets and rate limits; use bounded retries with jitter for transient errors only.
- Add alerts for elevated 5xx, queue backlog, failed audit writes, unexpected provider spend, and repeated approval failures.

### P2 — provider flexibility
- Keep a stable internal request/response contract independent of Gemini or OpenAI.
- Validate provider output before returning success.
- Record model ID, provider request ID, token usage, latency, and sanitized error category.
- Add a fallback only after response equivalence and safety behavior are tested. Never silently downgrade or pretend a failed provider succeeded.

### P3 — backups and disaster recovery
- Verify the current Supabase backup schedule, retention, and point-in-time recovery entitlement.
- Export critical schema and configuration in a controlled, secret-free backup.
- Perform a restore drill in an isolated environment and document recovery time and recovery point.
- Keep a tested rollback path for Edge Functions and application deployments.

## Release gates

No production release until:
- critical Edge Function failures are resolved and the worker is authenticated;
- database security findings are triaged with documented decisions;
- provider live tests pass using synthetic prompts;
- Guardian negative tests demonstrate no unauthorized action;
- durable audit writes and restore are verified;
- monitoring, rate limits, cost limits, and rollback are in place.

## Change control

This document is an audit and plan only. It does not apply migrations, change RLS, alter grants, rotate secrets, deploy functions, change backups, or modify production configuration.
