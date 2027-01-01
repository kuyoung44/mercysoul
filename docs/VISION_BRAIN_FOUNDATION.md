# MercySoul Vision Brain — Foundation v1

Repository: kuyoung44/mercysoul  
Branch: feat/vision-brain-foundation-2027-01-01  
Status: foundation proposal committed to an isolated feature branch; hosted database application intentionally withheld.

## Objective

Establish a tenant-aware foundation for the Vision Brain workspace and requested modules. This release formalizes repository organization, environment boundaries, data contracts and database-side access controls. It does not claim that the UI, ingestion providers, scanners, Paystack webhooks or morning scheduler are already implemented.

## Target repository structure

src/
  vision-brain/          request orchestration and SI Bot
  ai/                    model routing and provider adapters
  analytics/             event normalization and ad metrics
  content/               brand voice and generation pipeline
  scanners/site-health/  technical SEO and site checks
  scanners/opportunities/ grant and opportunity discovery
  workspace/             tenant and role-aware services
  payments/paystack/      server-side verification and webhook handlers
  briefings/              daily briefing assembly and delivery
supabase/
  config.toml
  migrations/
  tests/
  functions/
docs/
  VISION_BRAIN_FOUNDATION.md

This is the target module map, not a claim that every directory already exists in source.

## Environment isolation

| Tier | Target | Purpose | Rule |
|---|---|---|---|
| Local development | Supabase CLI local stack | schema iteration and tests | synthetic data only |
| Shared development | dedicated project/ref to be provisioned | integration testing | never reuse production credentials |
| Staging | mercysoul-staging (ref tyubljkyiuawvzotqzyw) | pre-release verification | isolated Auth, DB, Storage and keys |
| Production | MercySoul-os (ref clxkaxoobtlmofiugwvf) | live data only | approval-gated migrations and deploys |

Observed 2027-01-01: Supabase reported MercySoul-os and mercysoul-staging as INACTIVE. The production project's main branch reported MIGRATIONS_FAILED; staging returned no development branches. These are blockers, not successful environment verification.

Do not activate, reset, merge, migrate or deploy hosted projects in this change. Create a distinct development project before shared development; never point local or staging clients at production.

## Environment variables

Client-safe:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

Server-only:
- SUPABASE_URL
- SUPABASE_SECRET_KEY (or currently supported server-side secret key)
- PAYSTACK_SECRET_KEY
- provider OAuth credentials and webhook secrets

Never prefix a secret with NEXT_PUBLIC_. Never commit values. Use distinct values for each environment. Secret/service keys bypass RLS and stay in trusted server code.

## Database model

The migration creates 16 public tables:
- Identity/tenancy: workspaces, workspace_memberships, brands
- SI Bot: assistant_threads, assistant_messages
- Brand content: content_assets
- Analytics/ad ingestion: analytics_sources, analytics_events, ad_metrics_daily
- Opportunity scanner: opportunities, opportunity_scans
- Site health/SEO: site_scans
- Payments: payments, subscriptions
- Governance/briefing: audit_events, briefings

Every public table has RLS enabled. Tenant-scoped policies call a narrowly scoped helper in the unexposed private schema. The helper is SECURITY DEFINER only to read membership rows without recursive RLS; it has an empty search path, schema-qualified references, checks auth.uid(), and is executable only by authenticated users. Authorization never trusts user-editable user_metadata.

## Roles

- owner: workspace ownership and member administration
- admin: workspace configuration and brand/content administration (membership changes remain owner-only in this initial migration)
- editor: content, brand and scanner operations
- analyst: analytics, ad metrics and finance read access
- viewer: read-only workspace visibility

SI Bot conversations are private to their creator. Payment/subscription writes, audit writes, provider ingestion writes and briefing generation are server-side only by default. The server must independently authenticate and authorize every privileged operation.

## Module implementation order

1. Repository/environment foundation and RLS schema.
2. SI Bot workspace, authenticated sessions, thread/message persistence.
3. Brand voice profiles and draft/review/approval content pipeline.
4. Analytics event ingestion and normalized ad-metric imports.
5. Site health/SEO scanner with bounded fetches and SSRF protections.
6. Grant/opportunity scanner with source URL, deadline, eligibility evidence and last-verified timestamp.
7. Multi-brand UI and role-aware navigation/API checks.
8. Paystack initialization, signature-verified webhook, server-side transaction verification, idempotency and subscription reconciliation.
9. Morning briefing scheduler with per-user timezone, opt-in delivery and retry safety.

## Payment invariants

A browser redirect is not proof of payment. Mark a payment successful only after server-side Paystack verification confirms reference, amount, currency and expected customer/workspace. Verify webhook signatures against the raw request body, deduplicate provider event IDs and references, and record reconciliation evidence. Never store card PAN/CVV or secret keys.

## Verification plan

Run locally first:
1. supabase start
2. supabase db reset
3. Run supabase test db if supported by the installed CLI, otherwise execute supabase/tests/vision_brain_security_checks.sql.
4. Run Supabase database advisors when supported and remediate findings.
5. Run the repository's existing npm run check and npm test.
6. Test cross-workspace reads/writes with two distinct Auth users and verify role denials for viewer/editor/analyst boundaries.

Do not call the schema production-ready until dynamic cross-tenant and role tests pass on a disposable development database and advisors are reviewed.

## Approval gates

- Feature branch only; no direct writes to main.
- No hosted database mutation in this change.
- No environment secrets or provider connections in Git.
- No Paystack live transaction or subscription activation without founder approval.
- No scheduled email delivery until opt-in, recipient, timezone and provider configuration are verified.
- Open a reviewable PR only after CI and database tests are available.
