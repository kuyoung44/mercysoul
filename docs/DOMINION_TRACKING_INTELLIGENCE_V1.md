# Dominion Tracking Intelligence (DTI) v1

DTI is the first-party event and operational visibility layer for MercySoul Dominion.

## Architecture

- **Event contract:** `src/tracking-intelligence.js` validates a fixed event vocabulary, normalizes timestamps, limits event properties, and discards sensitive property names.
- **HTTP API:** `src/tracking-intelligence/http.js` exposes ingestion, status, event history, and summary endpoints.
- **Persistence:** Supabase table `mercysoul_tracking_events`; in-memory fallback is explicitly marked process-memory and is not durable.
- **Dashboard:** `/dominion-tracking.html` provides a mobile-first operator view.
- **Future adapters:** GitHub, Vercel, Supabase health, CRM, consented web analytics, and authorized asset inventory should emit the same event contract. Each adapter must be separately configured and permission-scoped.

## API

- `GET /api/tracking/status` — public capability and storage status.
- `POST /api/tracking/events` — submit one allow-listed event; rate-limited.
- `GET /api/tracking/summary?days=30` — administrator-only metrics.
- `GET /api/tracking/events?days=30&limit=50` — administrator-only event history.

Administrator endpoints require `Authorization: Bearer $ADMIN_API_TOKEN`. Do not place the token in a URL, browser storage, analytics event, or source control. The dashboard keeps it only in the current page session.

## Event vocabulary

`page_view`, `lead_created`, `checkout_started`, `purchase_completed`, `task_started`, `task_completed`, `deployment_succeeded`, `deployment_failed`, `test_run`, `security_alert`, `asset_registered`, `customer_feedback`.

Properties are deliberately restricted to short strings, finite numbers, and booleans. Keys resembling names, email, phone, address, location, credentials, tokens, or secrets are discarded. Use opaque, short-lived session identifiers only when consent and a published privacy notice permit them. Never collect precise location, SIM identifiers, private message contents, or covert device telemetry.

## Setup

1. Review and manually apply `supabase/migrations/202612070001_dominion_tracking_intelligence.sql` in the intended Supabase project.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_API_TOKEN` in the deployment environment. Keep service credentials server-side only.
3. Set `REQUIRE_DURABLE_PERSISTENCE=true` after the table and credentials are verified. Without it, the API can run in process-memory mode, which resets on restart and is not suitable for production reporting.
4. Run `npm test` and `npm run check`; verify the dashboard and API in a preview deployment before production.

## Safety and evidence boundaries

- DTI observes MercySoul-owned systems and events explicitly submitted by authorized integrations.
- It does not track arbitrary SIM cards, people, or devices, and it does not claim access to third-party accounts without authorized connectors.
- No automated deployment, publishing, messaging, billing, database mutation, or other external action is initiated by a metric or alert.
- The migration is a reviewed artifact only; it is not applied automatically.
- Production deployment and secret changes remain separate, explicitly approved steps.
