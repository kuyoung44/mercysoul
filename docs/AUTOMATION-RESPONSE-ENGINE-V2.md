# MercySoul Automation Response Engine 2.0

**Status:** Feature-branch implementation; draft-only foundation  
**Runtime integration:** Connected to Vision Brain HTTP chat and MercySoul Bot chat; outbound dispatch is held for approval-required requests  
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

## Runtime integration completed on this feature branch

- `api/chat.js` classifies Vision Brain chat input before calling Gemini and returns the automation plan with the response.
- `src/agent/mercysoul-bot.js` attaches the same plan to MercySoul Bot responses and stops before model invocation when a consequential action is requested.
- WhatsApp Cloud and Facebook Messenger webhook handlers hold outbound reply dispatch when the Guardian marks a request as approval-required.
- Sales, support, and appointment requests are marked for human review; this is a recommendation, not a durable approval record.
- These changes do not create or send approvals, persist tasks, or execute consequential actions.

## Next integration gates

Before this module is connected to further live services:
- Add authenticated approval-management endpoints and request-level authorization.
- Persist tasks and audit events using the configured durable store.
- Bind approvals to an immutable proposal digest, exact action, scope, approver, and expiry.
- Add idempotency keys and retry limits for provider adapters.
- Add provider-specific adapters with least-privilege credentials and an approval-aware dispatch boundary.
- Add end-to-end tests in a non-production environment.
- Keep production rollout and database migrations behind separate explicit approval.


## Preview verification note

The feature-branch Vercel build completed successfully. A live GET request to the Vision Brain chat function returned `FUNCTION_INVOCATION_FAILED` because the Preview environment is missing the required `GEMINI_API_KEY` configuration. The runtime log identifies this configuration dependency before the handler is invoked. No secret was requested, exposed, or changed. End-to-end chat verification remains blocked until the project owner configures the required Preview environment variables in Vercel.

## Verification

Run the repository test command (\`npm test\`) and syntax checks (\`npm run check\`) in a compatible Node.js environment. A successful source commit or preview build alone does not establish live automation capability.
