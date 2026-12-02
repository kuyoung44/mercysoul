# MercySoul Automation Response Engine 2.0

**Status:** Feature-branch implementation; draft-only foundation  
**Runtime integration:** Not yet connected to HTTP routes, external providers, or production  
**Execution:** Disabled by design

## Purpose

Provide a predictable response-planning layer for MercySoul Dominion. The engine classifies incoming requests, assigns a risk level, prepares a response envelope, and identifies when human review or explicit approval is required.

## Processing contract

1. RECEIVE the request and normalize bounded text fields.
2. ROUTE using an explicit intent or conservative deterministic classification.
3. THINK / PLAN by creating a structured response and workflow steps.
4. GUARDIAN assigns risk and blocks consequential actions from execution.
5. APPROVE is a human-controlled future handoff; this module does not authorize actions.
6. EXECUTE remains blocked by design in this module.
7. VERIFY and RECORD are represented as pending workflow stages until durable runtime integration exists.

## Response classes

- \`draft-ready\`: low-risk informational response that can be presented to the user.
- \`review-recommended\`: sales, appointment, or support response that should be checked before sending.
- \`approval-required\`: a consequential action such as sending, publishing, deployment, payment, database/account changes, deletion, or device control.

## Security invariants

- No network calls or provider integrations.
- No email, chat, publishing, payment, deployment, database, or device side effects.
- Every generated plan returns \`executionAllowed: false\`.
- \`externalMutation\` remains false because this module only drafts and plans.
- Human judgment remains required for consequential operations.
- Input text is bounded; empty requests are rejected.

## Next integration gates

Before this module is connected to live services:
- Add authenticated HTTP endpoints and request-level rate limits.
- Persist tasks and audit events using the configured durable store.
- Bind approvals to an immutable proposal digest, exact action, scope, approver, and expiry.
- Add idempotency keys and retry limits for provider adapters.
- Add provider-specific adapters with least-privilege credentials.
- Add end-to-end tests in a non-production environment.
- Keep production rollout and database migrations behind separate explicit approval.

## Verification

Run the repository test command (\`npm test\`) and syntax checks (\`npm run check\`) in a compatible Node.js environment. A successful source commit or preview build alone does not establish live automation capability.
