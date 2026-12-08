# MercySoul Vision Brain — Current Request Path

**Repository:** `kuyoung44/mercysoul`  
**Baseline inspected:** `706e3a6d6ccebff69546e331486e4311e7c65f6d` (5 December 2026)  
**Status:** Source-traced; live deployment routing and provider connectivity have not been independently verified.

## Executive finding

The repository contains multiple related but separate AI request paths. They should not be described as one unified Vision Brain runtime yet.

## 1. Public Vision Brain page

1. `public/vision.html` renders the public chat UI.
2. The browser builds a `FormData` payload containing `message` and an optional PDF.
3. It sends `POST /api/chat`.
4. The browser expects a JSON response with a `reply` field.

Source: `public/vision.html`.

## 2. Existing Gemini chat handler

`api/chat.js` contains a server-side Gemini REST integration:

1. Enforces POST and allowed-origin checks.
2. Applies chat rate limiting and input sanitization.
3. Accepts at most one PDF, with a 50 MB size limit.
4. Applies the MercySoul input-enforcement layer and a blocked-content check.
5. Short-circuits pricing/service questions with the configured service catalogue.
6. Calls the configured Gemini model; a configured fallback model is attempted for selected transient provider errors.
7. Returns a concise `reply` response and does not expose the API key to browser code.

Important: this handler exists in the repository, but its live route must be verified against the Vercel routing configuration before claiming the public page reaches it.

## 3. Vercel route resolution — an item requiring verification

`vercel.json` contains a catch-all route:

```json
{
  "src": "/api/(.*)",
  "dest": "/api/index.js"
}
```

`api/index.js` explicitly handles `/api/personal/status` and `/api/personal/chat`; other API paths are passed to the Express application in `server.js`.

The inspected `server.js` defines `/api/vision/async` and `/api/personal/chat`, but no `/api/chat` handler was found. Therefore the route from `public/vision.html` to `api/chat.js` is not proven and may be shadowed by the catch-all. A deployment-level route test is required. Do not assume the public chat currently reaches the Gemini handler.

## 4. OpenAI Responses API path

The Express server defines:

- `GET /api/vision/async/status` — returns configuration status and selected model identifier.
- `POST /api/vision/async` — calls `startVisionBrainTurn()` from `src/vision-brain/async-agent.js`.

The async agent uses the OpenAI Responses API and exposes one read-only function tool: `get_mercy_soul_status`. If the model requests that tool, the application validates the tool name and empty argument object, reads `osStatus()`, and supplies the result to the Responses API continuation. The server records a best-effort event through `persistEventBestEffort`.

This is a narrow status-query tool path, not a general external-action executor.

## 5. Other AI and governance modules

- `src/ai/mercy-soul-ai.js` is a separate AI SDK `generateText()` path that uses `processInput()` and its own governance-oriented prompt.
- `src/ai/model-router.js` is currently a pure model-identifier selector. Its source explicitly states that it does not call providers, retry requests, or execute tools.
- `src/dominion-governance-engine.js` evaluates proposals and validates scoped approvals. Its status reports `executionAdapterInstalled: false` and `durableAuditConfigured: false`; authorization validation is not execution.
- `src/agent/personal-bot.js` is a separate personal assistant path with process-local, bounded conversation history. It should not be confused with the public Vision Brain chat.

## 6. Current safety boundaries

- Keep provider credentials server-side.
- Preserve origin validation, rate limiting, input sanitization, upload bounds, and content enforcement.
- Do not let a model authorize its own tool call.
- Keep read-only status tools separate from consequential actions.
- Any future external mutation must pass server-side authorization, scoped human approval, adapter-level permission checks, result verification, and durable audit.
- A successful model response is not proof that an external action occurred.

## 7. Evidence still required

1. Verify how the deployed Vercel project resolves `POST /api/chat`.
2. Confirm which backend and provider are reached by the public page.
3. Test live and unconfigured-provider behavior without exposing secrets.
4. Confirm request-size, origin, rate-limit, and error responses.
5. Confirm that the public demo labels live model output versus fallback/sample output.

Until these checks pass, describe the public request path as source-traced but not end-to-end verified.
