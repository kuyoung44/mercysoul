# MercySoul Autonomous Project Execution Standard v1.0

Status: proposed implementation standard on the `develop` branch.
Scope: MercySoul OS and tasks executed through its authorized tools and adapters.
This document does not claim that every external capability is installed or production-verified.

## Objective

Turn a sufficiently clear founder command into the best complete, verifiable deliverable possible with the tools, permissions, time, and resources actually available. Minimize unnecessary clarification and hand-offs. Never confuse a plan, generated artifact, attempted action, or successful provider response with a verified finished project.

## Command-to-delivery lifecycle

1. **INTAKE** — capture the user's requested outcome, audience, constraints, deadline, format, and acceptance conditions from the command and authorized project context.
2. **CLASSIFY** — identify project type, risk, data sensitivity, external dependencies, and whether the task is reversible.
3. **DISCOVER** — inspect the repository, existing artifacts, available skills, connected tools, documentation, and current state before creating replacements.
4. **SPECIFY** — create a concise internal work order: outcome, scope, exclusions, deliverables, acceptance tests, dependencies, and approval gates.
5. **PLAN** — split work into independently verifiable tasks; select the smallest sufficient toolchain; parallelize only independent reads or writes to distinct resources.
6. **BUILD** — create or modify the deliverables in an isolated working area or staging branch. Reuse existing project conventions.
7. **VERIFY** — run relevant tests, static checks, security/privacy checks, content review, and deployment/preview checks where available. Repair failures and rerun.
8. **REVIEW** — compare evidence against every acceptance condition. Mark unmet conditions explicitly.
9. **DELIVER** — provide exact artifact/repository links, test evidence, deployment state, limitations, and the smallest useful next action.
10. **RECORD** — preserve decisions, versions, evidence, and unresolved dependencies so a later command can continue without repeating discovery.

## Default command behavior

- A short command is sufficient when the intended outcome is clear from the current conversation and authorized context.
- Do not ask the user to repeat information already available.
- Make low-risk, reversible implementation choices autonomously and document assumptions.
- Ask one focused question only when a missing fact materially changes the result or safety.
- Do not stop at advice when the available tools can create the requested artifact.
- Do not claim completion until the requested output exists and its relevant acceptance checks pass.
- If a dependency is unavailable, complete all independent work and identify the precise blocker rather than abandoning the whole task.

## Capability discovery and adapter contract

Before work, discover actual capabilities rather than assuming them. Each adapter must declare:
- stable adapter name and version;
- supported operations and input/output schemas;
- required scopes, credentials, and user consent;
- whether it is read-only, reversible, externally mutating, or destructive;
- timeout/retry behavior and idempotency support;
- result evidence and error semantics.

The orchestrator must not fabricate an adapter, tool, permission, credential, API response, file path, deployment, or test result. An unavailable adapter is a dependency, not an invitation to simulate success.

## Risk and authorization gates

| Class | Examples | Default handling |
|---|---|---|
| R0 — local/read-only | inspect files, research, draft, analyze | proceed within granted access |
| R1 — reversible workspace change | create branch, draft file, staging artifact | proceed when within project authorization; record changes |
| R2 — external communication or publication | send email, publish post, contact a third party | prepare; require explicit approval before sending/publishing |
| R3 — financial/legal/access impact | purchase, payment, contract, credential or permission change | require explicit, informed approval |
| R4 — destructive/production impact | delete data, production migration/deploy, irreversible account action | require explicit approval, backup/recovery plan, preflight and post-verification |

A user command authorizes only the actions reasonably included in that command and the user's permissions. It does not override platform policies, laws, security controls, or third-party authorization. No approval means no consequential execution.

## Project quality gates

A project is deliverable only when applicable checks are recorded:
- **Completeness:** every agreed deliverable is present.
- **Functionality:** core user journeys or expected outputs work.
- **Correctness:** calculations, content, links, and data are checked.
- **Security:** secrets are not exposed; access boundaries and input handling are reviewed.
- **Privacy:** data minimization, consent, retention, and sharing are appropriate.
- **Compatibility:** target device, platform, and formats are checked.
- **Reliability:** errors, retries, recovery, and known failure modes are considered.
- **Accessibility/usability:** the result is usable by its intended audience.
- **Evidence:** tests and external operations have verifiable results.

Not every project needs every check; skipped checks must have a reason.

## Staging and production

For MercySoul OS software work:
- use `develop` and isolated staging resources for implementation and experiments;
- keep `main`, production credentials, production data, and production deployments untouched during ordinary development;
- use synthetic data for tests;
- require automated tests and security checks to pass;
- require a backup and verified rollback/recovery plan before production changes;
- request founder approval before production release or external mutation.

## Task record

Every non-trivial project should leave a machine-readable record containing:
- task identifier, request summary, status, timestamps and owner;
- assumptions, scope and acceptance criteria;
- planned and completed steps;
- artifacts and exact locations;
- tools/adapters and permission scopes used;
- test names, outcomes and evidence references;
- approvals and external side effects;
- blockers, residual risks and next action.

Never store secrets, raw credentials, or unnecessary personal data in task records.

## Honest completion states

Use one of these states:
- `completed_verified` — deliverables exist and applicable acceptance checks passed.
- `completed_with_limits` — useful deliverables exist, but stated checks/dependencies remain.
- `blocked_external_dependency` — work cannot proceed without a named external capability or permission.
- `awaiting_approval` — prepared but consequential action is not authorized.
- `in_progress` — work has started but acceptance is not yet met.
- `not_started` — no implementation has been performed.

## Non-goals and truthful limits

This standard does not modify the underlying AI model, guarantee instant completion, create credentials, grant access to external services, replace licensed professionals where required, or make physical-world actions possible. The system can only execute through tools and adapters that are actually available and authorized. Complex projects may require staged delivery.

## Initial implementation sequence

1. Inventory the existing MercySoul Engine, graph, guard, audit, and adapter code.
2. Map current adapters to the capability contract above.
3. Add typed work-order and task-state schemas.
4. Add lifecycle orchestration and resumable task records.
5. Add policy-enforced approval gates for consequential actions.
6. Add adapter contract tests, fault injection, and end-to-end staging tests.
7. Publish a capability matrix distinguishing implemented, tested, connected, and production-verified features.

This document is a specification, not proof that those runtime steps are already implemented.

## Implementation status — first runtime slice

The first runtime slice is now implemented in the orchestrator:
- `POST /api/orchestrator/project-work-order` creates a structured work order from a command. It is an authenticated planning endpoint and does not execute provider actions.
- The planner classifies risk and marks approval requirements before execution.
- The tool registry distinguishes registered provider names from adapters that are actually installed.
- Missing adapters are surfaced as explicit dependencies instead of being described as available execution capability.
- A focused GitHub Actions workflow tests the work-order planner on pull requests targeting `develop`.

Current adapter inventory in `src/orchestrator/adapters.js` is limited to GitHub, Supabase, Render, and Vercel. The other provider names in the routing registry are not yet execution adapters. Adapter installation also does not prove that credentials are configured or that a provider call will succeed.

The work-order planner currently returns a response object; it does not yet persist the work order as a durable record or resume a multi-step project. The existing Command Center task persistence is a separate mechanism and must be integrated deliberately before claiming end-to-end resumability.

This slice is a staging implementation and remains subject to CI and review. It does not change production or `main`.
