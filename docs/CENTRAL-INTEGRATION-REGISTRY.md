# Central Integration Registry

## Purpose
The registry is the first milestone of the MercySoul Central Command integration architecture. It catalogs the six planned providers without claiming that any provider is connected.

## Current release boundary
- Mode: catalog-only.
- Provider status: not_connected.
- Permission baseline: read_only.
- Write operations: disabled.
- Credentials: none stored or requested.
- External API calls: none.
- Approval and execution: not implemented in this milestone.

## Providers
Notion, Dropbox, Google Calendar, Linear, Atlassian, and Miro.

## API
- GET /api/integrations

The endpoint returns the registry version, provider metadata, permission mode, connection status, totals, and an explicit note that records are catalog entries only.

## Interface
Open /integrations.html from the deployed MercySoul application. The page is mobile-responsive and links back to /command-center.html.

## Verification
Run `npm test`. Registry tests assert the provider list, read-only permission baseline, disconnected status, and disabled execution.

## Next milestone
After the database environment is confirmed healthy, persist provider metadata and audit events in Supabase. Then add one provider at a time, beginning with read-only OAuth scopes. Do not enable write scopes without founder approval.
