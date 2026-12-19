# MercySoul Unified Workspace & Self-Build Operating Model

**Status:** proposed implementation on `feat/unified-self-building-workspace`  
**Workspace:** `/workspace`  
**Founder authority:** retained by the MercySoul founder.

## One workspace

The LEGACY_44 workspace is the phone-first entry point for:
- Overview and trusted launch links.
- Browser launch and local bookmarks.
- Application connection guidance (provider-managed OAuth only).
- Defensive security checks and permission guidance.
- Local activity history.
- The existing MercySoul OS Command Center, embedded under **Build Engine**.

The embedded Command Center uses existing OS API routes. It is not a second implementation of the agent or a new permission system. Its online state depends on the backend being deployed and healthy.

## Self-build lifecycle

`OBSERVE → VERIFY → PLAN → CHANGE IN DEVELOPMENT → TEST → REVIEW → STAGE → FOUNDER APPROVAL → PRODUCTION → VERIFY → RECORD`

### Automated without routine interruption
- GitHub Actions runs the repository build, tests, and runtime/security checks on pushes and pull requests targeting `develop` and `main` through the existing MercySoul OS workflow.
- The existing weekly workflow continues to run scheduled verification.
- Dependabot proposes weekly npm and GitHub Actions dependency updates as pull requests.
- CI produces build reports and artifacts where configured.

### Always gated
- No automatic merge of generated or dependency pull requests.
- No production deployment from the workspace UI.
- No automatic changes to production database schemas, access policies, secrets, payment configuration, or account permissions.
- No secret values in browser code, source control, logs, or chat.
- No external messages, spending, legal/financial commitments, destructive operations, or material production changes without the required explicit authorization.
- A failed check blocks release; a rollback plan is required for material production changes.

## Environment separation

Use `develop` and the dedicated staging Vercel/Supabase resources for experiments. Use `main` and production resources only after review and verification. Never reuse production credentials or customer data in staging.

## Limits and honest status

A static workspace page cannot grant itself Android permissions, access other apps' private data, create credentials, or operate without an available backend. The iframe exposes only the capabilities already provided by the Command Center API and its server-side authorization. A successful GitHub CI run is not proof that a Vercel deployment, Supabase migration, payment, or external integration is live.

## Recovery

For an unsuccessful change: stop rollout, retain CI/deployment logs, revert the isolated branch or deployment, restore from verified backups where required, verify health, and record the incident and corrective action.
