# Sovereignty 02 — Phase 1 Read-Only Command Centre

**Implementation branch:** `governance/sovereignty-02-command-centre`  
**Delivery status:** Implemented in source; runtime deployment and end-to-end authentication remain unverified.  
**Scope:** Read-only founder overview, asset register, evidence journal, approval queue, and durable health reporting.

## Access and safety

- Page: `/command-centre`
- API: `GET /api/command-centre/overview`
- API access requires the existing `ADMIN_API_TOKEN` as a Bearer token.
- The browser holds the token in page memory only. It is not written to localStorage, sessionStorage, cookies, or a URL. The user can lock the page to clear it.
- The interface exposes no approval, execution, payment, publication, deletion, or editing controls.
- The service-role credential remains server-side. The API response redacts keys whose names indicate secrets, tokens, passwords, credentials, contact details, or authorization data.
- The dashboard is read-only for user records. Loading the overview runs one bounded service-health heartbeat upsert/read-back against a dedicated probe row.

## Durable health model

The previous health signal inferred health from the presence of Supabase URL and service-role credentials. That was not sufficient evidence of connectivity or durable storage.

The new `verifyDurablePersistence()` routine:
1. Checks that the required server-side configuration exists.
2. Upserts a single stable heartbeat row in `public.mercysoul_health_probes` using a fresh UUID.
3. Reads the row back and verifies that the UUID written is the UUID returned.
4. Uses a bounded timeout and a short in-process cache to limit repeated probes.
5. Reports configuration, reachability, write/read-back verification, latency, last verification time, and a non-sensitive error code separately.

When durable persistence is required, missing credentials, a failed write, a failed read, a timeout, or a mismatched read-back makes `/health` return HTTP 503. When persistence is optional and not configured, the service may remain available but the persistence state is explicitly `not_configured`.

The event table `public.mercysoul_events` is now provisioned to match the existing server event writer. Both tables have RLS enabled and no client policies. The event table grants only SELECT/INSERT to `service_role`; the probe table grants only SELECT/INSERT/UPDATE for upsert and read-back. No `anon` or `authenticated` table grants are present (database owner privileges remain). The service-role key must never be exposed to browser code.

Schema operation record: [durable health and events SQL](../supabase/operations/mercysoul_durable_health_and_events.sql).

## Read model

- **Overview:** counts registered assets, available evidence entries, and pending approvals.
- **Asset register:** records source locations, evidence links, status, and ownership caveats. These are a curated initial register, not a complete legal IP inventory.
- **Evidence journal:** reads the event, governance audit, and framework audit tables. Sensitive fields are redacted before returning the data.
- **Approval queue:** reads governance decisions marked as requiring approval and not yet started. It displays scope, reason, risk, actor, policy and creation time. It does not approve or execute anything.
- **Source availability:** reports which backing tables could be read, so an empty queue is not confused with an unavailable data source.

## Verification status and limitations

- Supabase project `MercySoul-os` was confirmed active.
- Both new tables were confirmed present with RLS enabled.
- A policy inspection returned no RLS policies for the new tables.
- Privilege inspection confirmed explicit `service_role` grants and no `anon` or `authenticated` table grants.
- GitHub Actions passed 132 tests (132 passed, 0 failed), including durable write/read-back outcomes, event-table selection, read-only data access, approval mapping, and sensitive-field redaction. Syntax checks, dependency audit, build report, runtime health gate, and prohibited-content/security-content gate also passed on the latest tested PR commit.
- GitHub source changes are committed to the implementation branch and the latest tested PR commit passed the listed CI gates. Vercel preview deployment remains subject to the observed build-rate limit; no deployed REST/service-role health probe or live browser authentication test is claimed.

This phase is a guarded first release of the read-only interface. It is not a full security certification, backup/restore test, legal asset audit, or authorization redesign. Production merge and release remain separate approval decisions.
