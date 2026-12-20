# MercySoul Digital Core — Sovereign Architecture

**Version:** 1.0.0  
**Registry:** `public/mercysoul-core-manifest.json`  
**Repository:** `kuyoung44/mercysoul`  
**Deployment platform:** Vercel  
**Durable data platform:** Supabase project `MercySoul-os`  
**Status:** Architecture and registry baseline; preview-first

## Purpose

The MercySoul Digital Core is the software-defined foundation of MercySoul Dominion. It consolidates the institution's existing systems into a discoverable, versioned registry. It is not a physical semiconductor, a claim that every module is live, or a grant of authority over third-party systems.

MercySoul Dominion is the parent institution. MercySoul OS is the governed application and execution foundation. MercySoul Vision Brain is the intelligence and creative layer. Supporting systems provide governance, safety, knowledge, services, income workflows, evidence, and integrations.

## Institutional layers

1. **Dominion identity** — mission, public identity, founder stewardship, principles, brand, and legacy records.
2. **MercySoul OS** — application runtime, APIs, request routing, state handling, and service composition.
3. **Vision Brain** — AI reasoning, creative assistance, research, and approved tool orchestration.
4. **Guardian and governance** — policy evaluation, authentication, consent, approval, moderation, privacy, and audit.
5. **Knowledge and evidence** — source material, project records, manifests, health probes, and verification evidence.
6. **Creation and services** — creative outputs, websites, AI assistants, workflow automation, and client delivery.
7. **Income and stewardship** — quotes, checkout integrations, client records, payment verification, and transparent revenue reporting.
8. **Infrastructure** — GitHub source control, Vercel previews and hosting, Supabase persistence, and future replaceable hardware adapters.

## Request lifecycle

Every consequential request must follow:

`RECEIVE → ROUTE → THINK → PLAN → GUARDIAN → APPROVE → EXECUTE → VERIFY → RECOVER → RECORD`

Planning is not execution. A proposal is not approval. A successful API response is not proof that an external side effect occurred. External mutations remain disabled unless a specific action, scope, authenticated actor, and approval are all verified.

## Module registry

The machine-readable registry lists the current source paths and distinguishes source-level implementation from deployment verification. The registry must be updated when a module is added, renamed, retired, or materially changed.

| Domain | Current source examples | Responsibility |
|---|---|---|
| OS runtime | `server.js`, `agent-bootstrap.js`, `src/os-core.js` | HTTP runtime, request routing, core processing |
| Vision Brain | `src/vision-brain/`, `src/ai/` | AI-assisted reasoning and creative workflows |
| Agent orchestration | `src/agent/`, `src/orchestrator/` | Structured agent and tool workflows |
| Governance | `src/governance/`, `src/dominion-governance-engine.js` | Policy, authorization, constitutional checks |
| Safety and moderation | `src/dominion-moderation.js`, `src/watchtower.js`, `src/sealed-gate.js` | Content review, rate controls, safety boundaries |
| Execution control | `src/engine/` | Plan/execute separation and approval gates |
| Command Centre | `public/command-centre.html`, `src/command-centre-read-model.js` | Private read-only operations overview |
| Persistence | `src/supabase.js` | Durable storage and health verification |
| Income and services | `src/divine-income.js`, payment and KYC modules | Quote, service, and payment workflows |
| Integrations | `src/google-oauth.js`, `src/smartthings.js`, messaging adapters | Permissioned external connections |

These paths are a source inventory, not a certification that each integration is configured or operational in production.

## Deployment topology

- **GitHub:** canonical source, branches, pull requests, review history, and CI evidence.
- **Vercel project `mercysoul`:** primary MercySoul OS application. Keep its existing domains and production state unchanged during this foundation phase.
- **Vercel project `mercysoul-income-portfolio`:** separate income/portfolio deployment. Its preview SSO protection remains enabled.
- **Supabase `MercySoul-os`:** durable data layer. Keep service-role credentials server-side; do not add secrets to the registry or public client bundles.

A Vercel deployment marked READY means the platform build completed. It does not by itself prove route access, runtime integrations, data persistence, authentication, or payment completion.

## Hardware-ready boundary

The term **chip** in this project means a portable, modular software core until dedicated hardware is separately designed and manufactured.

Future hardware may host or accelerate selected local workloads, but it must communicate through a versioned adapter contract. Hardware adapters must not bypass the same authentication, consent, authorization, approval, safety, and audit rules used by cloud services.

The initial hardware interface is deliberately a design boundary, not an implemented driver:

- `identity`: device identity and attestation metadata;
- `capabilities`: declared compute, memory, and supported model capabilities;
- `input`: typed request envelope;
- `policy`: local policy version and required cloud policy checks;
- `result`: typed output with provenance;
- `audit`: signed or integrity-protected event reference.

No raw secrets, unrestricted shell access, or direct production credentials belong in a hardware manifest.

## Security invariants

1. No approval means no consequential execution.
2. No secret is stored in public files, browser storage, or the manifest.
3. Identity, authentication, authorization, and approval are separate checks.
4. No owner or administrator receives a safety or privacy bypass.
5. Third-party services remain under their own owners' authority.
6. Read-only previews remain read-only.
7. Payment status must be verified server-side with provider evidence.
8. Health checks and audit records must not expose personal or credential data.
9. Failed or ambiguous verification blocks release and triggers safe recovery.
10. Every material change is versioned and reviewable.

## Build and release sequence

1. Maintain the registry and architecture in a dedicated Git branch.
2. Run repository checks and security workflows.
3. Deploy only to a protected preview.
4. Verify the preview's routes, authorization, persistence, and evidence redaction.
5. Review the pull request and its parent dependencies.
6. Obtain explicit release approval before merging or promoting production.

## Verification status

At the time of this registry baseline, the prior Command Centre branch had five passing CI workflows and a READY Vercel preview deployment. Live endpoint authorization and deployed Supabase REST-path verification were still outstanding. The registry therefore labels the platform as **source-implemented / preview-pending verification**, not production-certified.

## Ownership and change control

The founder stewards MercySoul Dominion. Repository permissions, platform permissions, applicable law, user consent, and provider policies remain authoritative. This charter records internal architecture; it does not create external legal jurisdiction or override third-party rules.
