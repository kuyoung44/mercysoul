# Sovereignty 02 — Phase 0 Source Audit

**Observed:** 2026-12-18  
**Scope:** Read-only inspection of the `main` branch of `kuyoung44/mercysoul`  
**Status:** Source review only; no runtime, database, secret, or production configuration was changed.

## Confirmed source facts

1. **Existing service endpoints**
   - `GET /health` returns engine metadata and the result of `supabaseStatus()`.
   - `GET /api/status` exposes a broad operational status payload.
   - `GET /api/governance/dominion/status` exposes governance and engine status.
   - `POST /api/governance/dominion/propose` and `POST /api/engine/run` use the `ADMIN_API_TOKEN` bearer check.

2. **Static frontend**
   - Express serves the `public/` directory and the root route serves `index.html`.
   - A read-only command-centre page can be delivered as a static page, but a static page must not be treated as an authenticated founder console.

3. **Supabase persistence**
   - `src/supabase.js` uses server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for REST writes.
   - `persistEventBestEffort()` catches persistence failures and returns `persisted: false`; callers must not report those events as durably recorded.
   - `supabaseStatus().healthy` is currently configuration-derived: it reports healthy when credentials are configured, or when durable persistence is not required. It does not perform a live database connectivity or write/read verification.
   - Therefore, the existing `/health` response is not sufficient evidence of a successful durable write path.

4. **State and audit limitations**
   - `src/sealed-gate.js` stores its IP blocklist and interaction history in process memory. This state is not durable across restarts or multiple instances.
   - The current source includes best-effort event persistence, but this audit did not verify database table existence, RLS policies, backup/restore, or actual production connectivity.
   - The inspected `/api/status` route is not shown applying the `ADMIN_API_TOKEN` guard. Do not put personal, financial, secret, or sensitive founder data in a public dashboard based on this endpoint.

## Phase 0 risk register

| Area | Evidence-based state | Required next step |
|---|---|---|
| Service health | Existing endpoint; DB health is configuration-derived | Add a bounded live connectivity probe and distinguish configured, reachable, and durable-write-verified |
| Persistence | Server-side Supabase REST writes exist | Verify schema, least-privilege policies, failure behavior, and a read-after-write test in a non-production environment |
| Founder console access | Admin token protects selected mutation routes; status route is separate | Design dedicated authenticated read access before showing private founder records |
| Audit trail | Best-effort event writes exist | Surface persistence outcome explicitly; never equate attempted logging with durable audit |
| Runtime state | Some controls are process-memory-only | Decide which state truly needs persistence and document safe migration; do not silently persist IP histories |
| Recovery | No restore exercise was performed in this audit | Create portable backup/export and perform a recorded restore test before claiming recovery-ready |

## Recommended implementation order

1. Correct health semantics first: `configured`, `reachable`, and `durableWriteVerified` must be separate states. Use bounded timeouts and avoid returning credentials or raw provider errors.
2. Add tests for missing configuration, connection failure, timeout, successful probe, and durable-persistence-required mode.
3. Build a public-safe, read-only project overview using only non-sensitive verified metadata.
4. Keep private assets, financial records, approvals, and personal founder data behind a dedicated authenticated session and least-privilege database policies.
5. Add approval and execution controls only after the read-only data path and audit persistence have been independently tested.

## Evidence boundary

This is a source inspection, not a live security audit. It does not prove that Supabase is currently reachable, that RLS is correctly configured, that backups exist, or that any preview/production service is healthy. No secrets were accessed or printed. No production changes were made.
