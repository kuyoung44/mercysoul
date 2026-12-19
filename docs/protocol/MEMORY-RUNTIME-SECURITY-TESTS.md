# MercySoul Memory Runtime Security Test Suite — v1

**Status:** Executable security reference tests on the staging branch.  
**Memory contract:** MSD-MEM-001 v1.0.0 (frozen; unchanged).  
**Provider gate:** CLOSED.

## Purpose

This suite turns the frozen contract's security requirements into executable authorization scenarios before any provider is connected. It is intentionally provider-neutral and makes no live Supabase calls.

## Test coverage

- Authentication required for all access.
- Owner and workspace isolation (including null-workspace mismatch).
- Explicit per-consumer allowlists.
- Revocation takes precedence over allowlisting.
- Classification clearance checks.
- Explicit, active, owner-bound, consumer-bound, scope-bound and unexpired consent for provider handoff.
- Provider write prohibition; providers cannot become authoritative memory writers.
- Deleted and archived lifecycle restrictions.
- Privileged deletion boundary.
- Deny-by-default operation handling.
- Audit outcome envelopes for allowed and denied decisions.

## Critical limitation

`src/contracts/memory-security-policy.test.js` contains a **reference policy model used as a test oracle**. It is not wired into the application, Supabase, an API route, or a provider adapter. Passing these tests proves only that the reference model matches the listed scenarios. It does not prove that production requests are protected.

## Required integration gates before provider connection

1. Identify the actual memory tables, views, RPCs, Edge Functions and service-role paths.
2. Verify RLS is enabled on every exposed table and test with distinct real staging users/workspaces.
3. Prove cross-owner and cross-workspace SELECT/INSERT/UPDATE/DELETE isolation using anon and authenticated roles; test UPDATE with both USING and WITH CHECK.
4. Review views for `security_invoker = true` or revoke exposed access; inventory SECURITY DEFINER functions and grants.
5. Prove provider allowlist, classification, consent scope, expiry and revocation are enforced server-side—not merely in prompts or client code.
6. Prove provider credentials cannot write authoritative memory and no service-role secret reaches a client or provider.
7. Prove deletion/revocation propagation, minimal-context projection, retention controls, error handling, recovery and immutable audit evidence.
8. Run the tests against a dedicated staging Supabase project with synthetic records only. Never use production credentials or production personal data.
9. Obtain explicit founder approval after evidence review. Until then, no provider connection, migration, credential installation or production deployment.

## Run locally

```bash
node --test src/contracts/memory-security-policy.test.js
```

This workflow is a static, no-secret, no-network test. It does not mutate a database or deploy anything.
