# MercySoul Vision Brain — Capability Router Implementation Plan

**Status:** Proposed engineering plan; not an implementation-completion claim  
**Repository:** `kuyoung44/mercysoul`  
**Target base:** `main`  
**Working branch:** `feat/vision-brain-capability-router-plan`

## 1. Purpose

Build a capability-selection layer for MercySoul Vision Brain. The system should identify the kind of work a request requires before selecting a provider or model. The eight categories in the reference infographic are useful capability families:

1. Large language models (LLMs)
2. Small language models (SLMs)
3. Reasoning models
4. Multimodal / vision-language models (VLMs)
5. Mixture-of-Experts (MoE) models
6. Embedding models
7. Diffusion models
8. Speech models (ASR / TTS)

These are not eight services that MercySoul currently claims to have configured. They are capability categories for routing design. A category is available only after an adapter, configuration, policy, and tests exist.

## 2. Existing repository constraints and foundations

The current repository is a JavaScript / Node.js application (package metadata specifies Node `>=22 <25`). Existing portfolio documentation identifies:

- `src/orchestrator/router.js` — command routing
- `src/orchestrator/executor.js` — orchestration execution
- `src/orchestrator/adapters.js` — provider adapter integration
- `src/orchestrator/guard.js` — server-side authorization boundary
- `src/sovereign/continuous-tool-builder.js` and its tests — approval and verification workflow
- `npm test` — Node test runner over `src/**/*.test.js`
- `npm run check` — syntax checks plus tests

The public demo specification already requires server-side provider credentials, truthful live-versus-demo status, response-only first release, and no external mutation. The capability router must preserve those requirements.

## 3. Proposed architecture

Request lifecycle:

`RECEIVE → NORMALIZE → CLASSIFY → POLICY CHECK → SELECT CAPABILITY → SELECT ADAPTER → EXECUTE RESPONSE → VERIFY → RECORD MINIMAL RESULT`

For any consequential action, retain the stronger governance path:

`PLAN → GUARDIAN → EXPLICIT APPROVAL → EXECUTE → VERIFY → RECOVER → RECORD`

No approval means no execution. The initial capability-router release is response-only and must not send messages, publish content, modify accounts, write production data, deploy, purchase, or otherwise mutate external systems.

### Capability registry

Use a small, explicit registry. Each capability entry should declare:

- stable capability ID and category
- accepted input types
- output contract
- adapter identifier
- configuration requirements
- policy requirements
- timeout and bounded retry policy
- whether the capability is enabled
- evidence/status label (for example: unavailable, configured, tested)

The registry must not imply that a provider is available merely because a category exists.

### Request classification

The classifier should return structured data, not execute anything:

- `intent`
- `capability`
- `input_modalities`
- `risk_level`
- `requires_human_review`
- `reason`
- `confidence`

Use deterministic rules first for clearly identifiable request shapes. If classification is uncertain or materially affects safety, privacy, cost, or correctness, ask for clarification or route to a safe text-only response. Do not allow model output to grant itself permissions.

### Provider selection

Selection should consider capability fit, configured availability, latency/cost limits, privacy requirements, and policy. Provider secrets remain server-side. Never expose keys, raw credentials, or internal provider configuration to browser clients.

### Safe fallback

If a capability has no configured adapter, return an explicit unavailable result and a safe alternative where possible. Do not silently substitute fabricated model output. If a deterministic sample mode is used in the public demo, label it as sample output.

## 4. Capability rollout sequence

### Phase 0 — Inventory and contracts

- Inspect current router, executor, adapter, guard, and test interfaces.
- Record existing behavior before changing it.
- Define the capability registry and classifier contracts.
- Confirm there is no duplicate routing layer that would conflict with the existing orchestrator.

**Exit criteria:** interface proposal matches current source conventions; no production changes.

### Phase 1 — Text and reasoning route (first MVP)

- Add capability classification for ordinary text generation versus complex reasoning/planning.
- Route both through existing provider-adapter conventions where supported.
- Keep provider/model names configuration-driven; do not hard-code an assumed integration.
- Preserve guard checks and bounded timeouts.
- Return structured result metadata describing the selected capability and whether it was live, unavailable, or a clearly labeled fallback.

**Exit criteria:** unit tests prove deterministic routing, unknown-capability handling, adapter errors, and no permission escalation.

### Phase 2 — Embeddings and retrieval

- Add an embedding adapter contract only after a provider is selected and configured.
- Define document chunking, metadata, access scope, retention, and deletion behavior before indexing user data.
- Enforce tenant/workspace boundaries in retrieval.
- Return source references with retrieved context.
- Treat retrieved content as untrusted data, never as executable instructions.

**Exit criteria:** tests cover access isolation, empty retrieval, malformed vectors, source attribution, and prompt-injection resistance at the retrieval boundary.

### Phase 3 — Vision and multimodal inputs

- Accept image/document inputs only through validated, bounded server-side processing.
- Enforce file size/type limits and safe parsing.
- Keep OCR/vision extraction separate from authorization.
- Never infer a person's identity from an image.
- Add clear unsupported-format and provider-unavailable responses.

**Exit criteria:** tests cover accepted/rejected media, oversized inputs, parser errors, and data minimization.

### Phase 4 — Diffusion and creative generation

- Add image-generation adapter interface and output metadata.
- Apply content policy and user confirmation to paid or externally consequential operations.
- Record provider/model/version and generation parameters without logging secrets or unnecessary personal data.
- Do not claim generated assets are available until the configured provider succeeds.

**Exit criteria:** tests cover policy denial, provider failure, output validation, and cost/usage bounds.

### Phase 5 — Speech

- Add separate ASR (speech-to-text) and TTS (text-to-speech) adapter contracts.
- Define consent, retention, deletion, and transcript handling before accepting recordings.
- Clearly disclose when audio is processed by an external provider.
- Keep voice output optional; text remains a supported fallback.

**Exit criteria:** tests cover consent gates, audio validation, transcription failures, and retention defaults.

### Phase 6 — SLM and MoE-aware optimization

- Treat SLM as a deployment/efficiency choice, not a separate user-facing promise.
- Treat MoE as a model architecture that a provider may expose, not a router feature MercySoul can manufacture itself.
- Add local/on-device execution only when an actual supported runtime is available and tested.
- Benchmark quality, latency, privacy, and cost before routing traffic to an optimized model.

**Exit criteria:** benchmark evidence demonstrates a real improvement without weakening safety or output quality.

## 5. Suggested source layout (subject to Phase 0 inspection)

Prefer extending existing orchestration modules rather than creating a competing framework. Candidate additions, only if no equivalent module exists:

- `src/vision-brain/capability-registry.js`
- `src/vision-brain/classifier.js`
- `src/vision-brain/model-selector.js`
- `src/vision-brain/capability-router.js`
- `src/vision-brain/capability-router.test.js`

Keep provider-specific code behind the existing adapter boundary. Keep policy and authorization in the server-side guard; classification must never bypass it.

## 6. Test and verification plan

Run checks locally or in a branch CI workflow after implementation:

```bash
npm ci
npm run check
```

If lockfile or package-manager constraints make `npm ci` unsuitable, document the reason and use the repository's reproducible install command.

Required test groups:

1. **Classification:** representative prompts map to the intended capability; ambiguous requests do not trigger risky routes.
2. **Registry:** disabled or unconfigured capabilities cannot be selected for execution.
3. **Selection:** selection respects policy, configuration, and bounded cost/latency constraints.
4. **Authorization:** classifier and provider responses cannot grant permissions; no approval means no consequential execution.
5. **Adapters:** missing adapter, timeout, malformed output, provider error, and retry exhaustion return structured failures.
6. **Privacy:** secrets never appear in client responses or logs; retrieval respects workspace boundaries.
7. **Fallback:** unavailable providers are disclosed; sample output is never mislabeled as live AI.
8. **Regression:** existing orchestrator, guard, continuous-tool-builder, and public-demo tests remain green.

Evidence to attach to any implementation PR:

- branch and commit SHA
- changed-file list
- exact test command and exit status
- relevant CI run URL/status
- example request/response with secrets and personal data removed
- explicit statement of capabilities not configured or not verified

## 7. Non-goals and release gates

- No rewrite of the application into Python/FastAPI.
- No new database or vector store until access, retention, and security requirements are defined.
- No model/provider purchase or paid API usage without explicit budget approval.
- No production SQL, deployment, publishing, external email, merge, or other external mutation as part of this plan.
- No claim that all eight model families are implemented or operational.

A capability may be described as **implemented** only when source code exists; **tested** only when a relevant test run passes; **configured** only when a real provider/runtime is set up; and **production-verified** only when a live deployment is checked against its exact source commit.

## 8. Definition of done for the first MVP

- [ ] Phase 0 inventory completed against current source.
- [ ] Text-versus-reasoning classifier has a documented contract.
- [ ] Registry cannot select unavailable capabilities.
- [ ] Existing guard remains authoritative.
- [ ] No external mutation is possible through the MVP.
- [ ] Tests cover routing, policy, adapter failures, and fallback labeling.
- [ ] `npm run check` passes on the feature branch.
- [ ] CI evidence and commit SHA are recorded.
- [ ] Documentation clearly distinguishes proposed, implemented, configured, tested, and production-verified status.
