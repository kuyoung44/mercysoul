# MercySoul Supabase persistence remediation

## Current findings (read-only audit)

- The application currently reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- Vercel's production project contains Supabase URL/secret-key variables only on named preview branches, not on the Production target.
- Vercel's staging project contains a preview URL on a named feature branch, but no visible Supabase secret key.
- These settings do not prove durable persistence is configured for the canonical staging or production deployments.

No secret values are recorded here. Never paste a Supabase secret key into GitHub, chat, a browser bundle, or a public document.

## Code compatibility

Supabase now recommends the server-only `SUPABASE_SECRET_KEY=sb_secret_...` key instead of the legacy `service_role` JWT. New secret keys must be sent using the `apikey` header, not `Authorization: Bearer`; legacy `service_role` JWTs continue to use both headers.

The MercySoul backend now accepts either:
- `SUPABASE_SECRET_KEY` (preferred; `sb_secret_...` format), or
- `SUPABASE_SERVICE_ROLE_KEY` (legacy compatibility).

The secret key remains server-side only. The frontend must never receive it.

## Required Vercel setup — owner action

### Staging project

In the `mercysoul-staging` Vercel project, configure the isolated staging Supabase project:
- `SUPABASE_URL` — staging project URL.
- `SUPABASE_SECRET_KEY` — staging project's server-only secret API key.
- `REQUIRE_DURABLE_PERSISTENCE=true`.
- Scope the values to the staging deployment target and the intended `develop` branch according to the Vercel project's Production Branch configuration.

### Production project

Only after staging has passed verification, configure the production Vercel project with a separate production Supabase project:
- `SUPABASE_URL` — production project URL.
- `SUPABASE_SECRET_KEY` — production project's server-only secret API key.
- `REQUIRE_DURABLE_PERSISTENCE=true`.
- Scope only to Production. Do not reuse staging credentials.

Do not copy values between environments. Use Vercel's encrypted environment-variable UI. Never print secret values in terminal logs.

## Verification sequence

1. Confirm the deployed server reports `auditPersistence.configured=true`, `required=true`, and `healthy=true`.
2. Write a harmless staging-only test event.
3. Read the event back from the staging event table using an authorized server-side path.
4. Confirm the event ID and timestamp match.
5. Confirm a missing/invalid key causes required-audit execution to stop rather than claim success.
6. Repeat production verification only after a separately approved production release.

## Guardrails

- No production database migration is part of this remediation.
- No RLS policy is weakened.
- No secret is committed to source control.
- No production environment variable is changed by this PR.
- Do not claim durable persistence until the deployed write/read round-trip succeeds.
