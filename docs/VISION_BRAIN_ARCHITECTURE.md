# MercySoul Vision Brain — Architecture and Evidence Map

**Project:** MercySoul Dominion  
**Founder:** Anuoluwapo Adeoye  
**Repository:** https://github.com/kuyoung44/mercysoul  
**Status:** Source-backed architecture overview; not a production security certification.

## 1. Purpose

MercySoul Vision Brain is the intelligence layer within the MercySoul Dominion ecosystem. It is intended to interpret user requests, use available context and model capabilities, produce structured plans or creative/technical outputs, and remain subject to MercySoul's authorization and verification controls.

MercySoul OS is the JavaScript orchestration and governance codebase around that intelligence layer. The model is not the authority for consequential actions.

## 2. Request lifecycle

The documented governance lifecycle is:

`RECEIVE → ROUTE → THINK → PLAN → GUARDIAN → APPROVE → EXECUTE → VERIFY → RECOVER → RECORD`

The lifecycle is a policy and architecture contract. The presence of a stage in documentation does not prove every route or adapter is active in every deployment.

## 3. Source-backed components inspected on the default branch

| Component | Source | Observed responsibility |
|---|---|---|
| Async Vision Brain agent | `src/vision-brain/async-agent.js` | Starts a Responses API turn, exposes a narrowly scoped status tool, runs the application-side tool call, and continues the conversation using the previous response ID |
| AI model router | `src/ai/model-router.js` | Selects a configured model identifier by task class; does not call providers, retry, or execute tools |
| AI invocation path | `src/ai/mercy-soul-ai.js` | Existing AI SDK `generateText()` path, identified in the multi-model design note |
| Governance evaluator | `src/dominion-governance-engine.js` | Evaluates proposed operations, marks mutations as requiring approval, validates scoped approval, and provides audit-entry helpers |
| Orchestration | `src/orchestrator/` | Command routing, adapters, execution handling, and authorization guard, as described in the engineering portfolio |

## 4. Current observed request/tool path

The inspected async-agent path works as follows:

1. `startVisionBrainTurn(input)` obtains a configured OpenAI client and starts a Responses API request using `VISION_BRAIN_OPENAI_MODEL`.
2. The model is given one declared function tool: `get_mercy_soul_status`.
3. If the response contains that function call, the application returns the call details to its caller; the application is responsible for invoking the tool.
4. `executeVisionBrainTool(call)` validates the tool name and empty argument object, then returns an OS status snapshot from `osStatus()`.
5. `continueVisionBrainTurn(...)` sends the tool result back as a function-call output using `previous_response_id`.
6. `visionBrainAsyncStatus()` reports whether the OpenAI key is configured, the configured model identifier, tool name, and async continuation mode.

**Important:** the source code's configuration check is not proof that a provider call succeeds, that a production key exists, or that a deployed environment is connected. Those require runtime evidence.

## 5. Model selection boundary

The inspected `src/ai/model-router.js` supports task classes: `general`, `fast`, `reasoning`, `coding`, `creative`, and `research`.

It resolves model identifiers from environment configuration and returns a selection result. Its status reports zero provider calls and no execution authority. A configured fallback identifier is reported but automatic fallback is disabled.

Model selection is therefore separate from provider invocation, tool authorization, and external execution.

## 6. Governance and authorization

The inspected governance evaluator:

- classifies mutating actions such as writes, updates, deletes, deploys, publishing, sending, charges, refunds, permission changes, credential changes, database mutations, repository mutations, and external API mutations;
- requires action, scope, owner, and issue/change reference fields;
- records mutation proposals as pending human approval;
- validates explicit approval against proposal ID, exact scope, approver, reason, expiry, and approval reference;
- returns authorization validation separately from execution; and
- exposes audit-entry creation and hash verification helpers.

Its status currently states that the module itself performs policy evaluation and audit helpers only, has no installed execution adapter, and does not claim control of external systems.

## 7. Trust boundaries

- **Model boundary:** model output is untrusted input; it cannot grant permissions.
- **Tool boundary:** only explicitly declared tools should be callable; validate tool name and arguments.
- **Authorization boundary:** identity, permission, scope, expiry, and explicit approval must be checked by the execution adapter.
- **Provider boundary:** credentials remain server-side; configured model names do not prove provider availability.
- **Persistence boundary:** audit durability must be verified independently; in-memory helpers alone do not establish durable records.
- **Deployment boundary:** production claims require a deployment URL, timestamp, and exact source commit.
- **External-system boundary:** MercySoul can only act through integrations and permissions actually granted by the relevant provider.

## 8. Architecture view

```mermaid
flowchart TD
    A[User request] --> B[MercySoul Vision Brain]
    B --> C[Intent and context analysis]
    C --> D[Model selection]
    D --> E[Configured model invocation]
    E --> F[Proposed response or tool call]
    F --> G[Tool name and argument validation]
    G --> H[Guardian and governance evaluation]
    H --> I{Consequential mutation?}
    I -->|No| J[Return response or plan]
    I -->|Yes| K[Scoped human approval]
    K --> L[Separately authorized adapter]
    L --> M[Verify provider result]
    M --> N[Record audit evidence]
    J --> N
```

This diagram is a conceptual map of the intended governed flow. The exact implementation coverage of each edge must be confirmed route by route before treating the diagram as a runtime trace.

## 9. Verification still required

- Trace the public HTTP/API entry point that calls the Vision Brain agent and the downstream response serialization.
- Verify all routes that can reach provider tools or mutating adapters.
- Run the current test suite and link the CI run to a commit.
- Confirm provider configuration and a successful non-sensitive runtime smoke test.
- Confirm whether audit events are persisted durably in the target environment.
- Verify deployed behavior against the exact commit.
- Review rate limits, input bounds, privacy handling, logging redaction, and error behavior.

## 10. Evidence references

- [Async agent source](../src/vision-brain/async-agent.js)
- [Model router source](../src/ai/model-router.js)
- [Governance evaluator source](../src/dominion-governance-engine.js)
- [AI engineering portfolio](AI_ENGINEERING_PORTFOLIO.md)
- [Multi-model design note](MULTI_MODEL_VISION_BRAIN_V1.md)
- [Public demo specification](VISION_BRAIN_PUBLIC_DEMO.md)

## 11. Claim discipline

This document describes the inspected source and the architecture it supports. It does not certify the entire application, claim universal originality, prove production availability, or claim autonomous authority. Update it when source changes and attach tests or runtime evidence to each stronger claim.
