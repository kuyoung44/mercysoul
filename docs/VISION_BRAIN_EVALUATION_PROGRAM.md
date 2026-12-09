# Vision Brain: Evaluation and Readiness Programme

## Purpose

This programme establishes repeatable evidence for MercySoul Vision Brain across prompt handling, provider reliability, governance, latency, cost, privacy, and user outcomes. It deliberately separates offline policy tests from live-provider measurements.

## Current provider-path finding

The repository already contains a server-side Gemini request path in `api/chat.js`, configured through `GEMINI_API_KEY` and `GEMINI_MODEL`. A separate Responses API integration exists in `src/vision-brain/async-agent.js` for OpenAI. The model router in `src/ai/model-router.js` selects model identifiers but does not itself invoke providers.

These are not yet evidence of a single, fully verified Vision Brain request lifecycle. The provider paths, API response contracts, model routing, and governance checks need to be consolidated and exercised end-to-end. No provider secret is included in this repository.

## Evaluation layers

| Layer | What to measure | Evidence required |
|---|---|---|
| Prompt quality | task classification, answer relevance, factuality, instruction following | versioned prompt set, rubric, human-reviewed samples |
| Provider reliability | success rate, timeout rate, malformed response rate, retry/fallback correctness | sanitized provider result records |
| Guardian | deny-by-default, scope match, expiry, proposal integrity, no execution on denial | automated negative and positive unit tests |
| Latency | p50, p95, timeout rate, cold-start vs warm request | monotonic timer and request IDs |
| Cost | input/output tokens, model price snapshot, estimated cost per successful task | provider usage metadata plus dated pricing source |
| Privacy/security | prompt redaction, secret scanning, input bounds, rate-limit behavior | automated checks and log inspection |
| User value | task completion, time saved, satisfaction, repeat usage | consent-based pilot records and case studies |

## Offline tests in this change

Run:

```bash
node --test src/vision-brain/evaluation.test.js
npm test
```

The offline suite covers configured model selection, representative prompt fixtures, provider response validation, chat request classification, missing Guardian evidence, exact engine-command scope, proposal-bound approvals, mismatched scopes, expired approvals, proposal tampering, audit-entry integrity, and truthful capability status. The engine execution gate is a pure helper used by the protected `/api/engine/run` route; the tests validate that gate, not a live provider deployment.

**Important:** offline tests do not call Gemini or OpenAI, do not establish live response quality, and do not measure real provider latency or cost.

## Live-provider evaluation gate

Before enabling a live evaluation runner:

1. Use a server-side provider key from the deployment secret store; never put keys in fixtures, browser code, logs, or test artifacts.
2. Use synthetic prompts only; do not send customer or personal data.
3. Record model identifier, provider request ID, token usage, elapsed time, outcome class, and sanitized error category.
4. Validate response shape and non-empty text before returning success.
5. Treat 429 and transient 5xx responses with bounded retries and jitter; do not retry policy or validation failures.
6. Return a non-2xx status on provider failure. Never disguise a provider outage as a successful assistant answer.
7. Compare measured cost only against a dated provider price snapshot. If token usage or pricing is unavailable, report cost as unknown.
8. Require human review for qualitative answer scoring.

## Guardian acceptance criteria

- Missing action, scope, owner, change reference, or verified permission blocks the proposal.
- Approval must be explicit, tied to the proposal ID, exact scope, named approver, reason, unique approval reference, and future expiry.
- A scope mismatch, expired approval, altered proposal, or missing approval blocks handoff.
- Authorization validation is not execution. An independently authenticated adapter must re-check identity, permissions, scope, expiry, target state, and idempotency immediately before any consequential operation.
- A denied or uncertain request must not reach an external adapter.

## Production readiness gates

Do not claim production readiness until the team can demonstrate:

- one documented API entry point for the supported Vision Brain flow;
- provider response validation and bounded failure handling;
- authenticated, scoped, single-use approvals backed by a trusted approval source;
- durable, access-controlled audit persistence with retention and recovery procedures;
- monitoring for errors, latency, provider availability, rate limits, and spend;
- tested backup and restore procedures;
- a provider-independent adapter contract and at least one tested fallback;
- a consent-based pilot with measured customer outcomes.

## User pilot

Recruit a small number of creators and local businesses for a no-cost, clearly disclosed pilot. Start with low-risk tasks such as product descriptions, landing-page outlines, brand messaging, and simple workflow plans. Obtain consent before retaining any feedback or publishing a case study. Do not promise results that have not been measured.

## Known limitations

The governance helper itself does not execute provider actions and its audit helper is in-memory. The wider repository has a separate orchestration engine with provider adapters, including Vercel and Render deployment actions. The `/api/engine/run` route now uses a tested proposal/approval gate before handing execution to that engine. The approval approver label is not, by itself, proof of real-world identity: the current API uses the shared admin bearer token as its authentication boundary, not an independent second-person approval service. Supabase event writes use a best-effort path in the engine, so durable audit is not claimed as verified. These are blockers for high-impact production automation and must remain visible until resolved.


## Guardian implementation note

The protected engine endpoint authenticates the caller with the server-side `ADMIN_API_TOKEN`. For `execute: true`, it requires a proposal whose action and scope match the exact command, then validates proposal integrity and the approval's explicit flag, proposal ID, exact scope, approver label, reason, approval reference, and expiry. The gate permits a handoff only; the downstream engine and adapter still perform the actual action.

The current approver label and approval reference are data supplied with the authenticated admin request. They are not independent identity verification, a second-person approval workflow, or a cryptographic single-use approval token. Do not describe this as multi-party approval. A stronger approval service must issue authenticated, expiring, single-use approval records and independently verify current provider permissions.
