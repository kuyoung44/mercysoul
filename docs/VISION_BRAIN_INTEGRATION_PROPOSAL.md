# MercySoul Vision Brain — Minimal Integration Proposal

**Status:** Proposal only; no provider integration or production route change is included in this branch.  
**Baseline:** `706e3a6d6ccebff69546e331486e4311e7c65f6d`.

## Objective

Create one understandable, testable Vision Brain request experience without removing existing safeguards, exposing credentials, or prematurely combining incompatible provider paths.

## Current problem

The codebase contains a public page that calls `POST /api/chat`, a Gemini handler at `api/chat.js`, an OpenAI Responses endpoint at `/api/vision/async`, a separate personal bot, an AI SDK service, and a pure model selector. These paths have different request contracts and provider behavior.

The Vercel catch-all in `vercel.json` appears to send `/api/chat` to `api/index.js`; the inspected Express server has no `/api/chat` route. Resolve this routing discrepancy before changing provider orchestration.

## Recommended minimal sequence

### Stage 1 — Prove and repair the route boundary

- Add a deployment-independent route contract test for the intended public chat route.
- Verify the actual Vercel route resolution.
- Make the smallest routing correction so the public page reaches one intended server-side handler.
- Preserve the current browser request and response contract unless a separately reviewed versioned contract is introduced.
- Do not expose `api/chat.js` or its credentials directly to the browser.

**Exit criteria:** a test proves the public page's `POST /api/chat` request reaches the intended handler and returns the documented response envelope.

### Stage 2 — Establish one internal Vision Brain service boundary

Create a server-only service interface, for example:

```js
generateVisionBrainResponse({
  input,
  attachments,
  requestId,
  mode
})
```

The route should remain responsible for HTTP concerns. The service should own prompt preparation, provider selection, normalized response metadata, and safe error mapping.

Start with the provider currently intended for the public chat. Keep the OpenAI Responses async status-tool path separate until its responsibilities and user-facing contract are deliberately unified.

### Stage 3 — Integrate model routing only through a compatible provider adapter

- `src/ai/model-router.js` currently returns model identifiers for the AI SDK / Vercel AI Gateway convention; it does not call a provider.
- `api/chat.js` currently calls Gemini's REST API directly.
- Do not pass an arbitrary AI SDK/Gateway model identifier into the Gemini REST URL.
- Introduce an explicit provider adapter that validates provider/model compatibility, or retain the current Gemini selection until that adapter is tested.
- Keep automatic fallback policy explicit, observable, and bounded. Never silently change providers without recording the selected route and reason.

**Exit criteria:** deterministic tests cover configured model selection, unsupported model/provider combinations, provider errors, and fallback behavior.

### Stage 4 — Preserve Guardian and approval boundaries

For the first public release, Vision Brain remains response-only:

- Keep current origin, rate-limit, sanitization, upload-size, and content-enforcement checks.
- Do not add shell, filesystem, repository, database, publishing, messaging, payment, or deployment tools.
- A model response or tool-call request cannot grant itself authority.
- Any future consequential action must require a separately scoped proposal, explicit human approval, adapter-side authorization re-check, result verification, and durable audit.

### Stage 5 — Acceptance tests

At minimum:

1. Valid text prompt returns the expected response envelope.
2. Empty/oversized input is rejected.
3. Disallowed origin and rate-limit conditions remain enforced.
4. PDF count and size limits remain enforced.
5. Input enforcement and blocked-content tests remain active.
6. Provider timeout and error responses are bounded and truthful.
7. Live provider output is distinguishable from fallback/sample output.
8. Provider credentials never appear in browser responses or logs.
9. No external mutation is possible through the response-only public path.
10. Route contract test proves the deployed route mapping.

## Explicit non-goals

- No automatic agent execution.
- No new database schema, RLS, or production secrets changes.
- No production deployment or environment-variable changes.
- No automatic model/provider fallback expansion.
- No merge or release in this proposal.

## Decision requested for a later implementation step

After Stage 1 route evidence is available, choose whether the canonical public Vision Brain provider remains Gemini or moves to an explicitly configured AI SDK provider adapter. Make that decision using compatibility, cost, latency, response quality, and operational evidence—not branding or model-name assumptions.
