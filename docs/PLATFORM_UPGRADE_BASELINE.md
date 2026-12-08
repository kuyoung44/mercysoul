# MercySoul Dominion — Platform Upgrade Baseline

## Purpose

This branch advances the existing MercySoul OS toward a coherent, observable and safer platform. The work is additive and preserves the existing approval and execution boundaries.

## Upgrade delivered in this tranche

1. **Vision Brain request path:** dedicated Vercel chat routing, response-envelope compatibility, and regression coverage.
2. **CI contract:** semantic engine lifecycle verification rather than brittle source-text matching.
3. **Release safety:** production deployment requires a manually dispatched workflow on `main`, an explicit confirmation input, successful security and test jobs, and configured Vercel credentials.
4. **Dependency reproducibility:** direct dependencies are pinned to the versions already represented by the committed lockfile; CI installs with `npm ci`.
5. **Readiness surface:** `GET /api/platform/readiness` reports configured components, blockers, governance posture and certification limitations without exposing credentials or attempting provider calls.
6. **Security checks:** the hardening workflow also runs on the dedicated `work/**` development branches.

## Readiness semantics

- `ready` means the declared configuration and guard contracts pass the local readiness calculation. It is not a production certification.
- `degraded` lists explicit missing configuration or required persistence blockers.
- `productionReadiness` remains `not_certified` until live provider calls, durable persistence, deployment and end-to-end workflows are independently verified.
- `externalExecutionEnabled` remains false in this read-only endpoint.
- An absent execution adapter is reported as `guarded_no_executor`, not disguised as an available capability.

## Next major phases

### Phase 1 — Provider boundary
Create one server-only Vision Brain service contract. Keep provider-specific adapters separate; model identifiers must not be passed across incompatible SDK/provider interfaces. Add timeout, cancellation, bounded retries, normalized errors and provider-mocked tests.

### Phase 2 — Durable operations
Verify Supabase schema/RLS and required tables in a non-production project. Define event retention, idempotency, request correlation and fail-closed behavior for features that require durable writes. Do not run production SQL from this branch.

### Phase 3 — Founder Command Center
Build a responsive, phone-first read-only operations view for service health, workflow results, integration configuration state, queued proposals and audit evidence. Mutating controls must remain approval-gated.

### Phase 4 — Release confidence
Add preview deployment verification, smoke tests, dependency review, secret scanning and a human-confirmed production release. Verify actual chat, PDF, provider, persistence and recovery flows before declaring launch readiness.

## Explicitly not done

No production deployment, database migration, secret rotation, provider credential validation, external messaging, automated publishing or merge is performed by this upgrade.
