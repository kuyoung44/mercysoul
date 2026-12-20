# MercySoul Dominion Command Language v1

**Status:** Proposed implementation on a staging/development branch  
**Purpose:** Make MercySoul easier to operate from a phone with short, memorable commands.

## Primary commands

- `44ms16` — master mode: inspect the mission, identify the highest-value safe work, build what is missing, test, verify, and report approvals.
- `MERCY, CARRY THIS.` — everyday workload-relief mode: organize the task, complete safe authorized steps, and bring back only genuine decisions or approvals.
- `SOULSOFT` — prefer phone-first, low-friction, low-cost or zero-cost, reversible solutions.
- `FULLDOMINION` — inspect the connected MercySoul ecosystem, including GitHub repository/branches/PRs/CI, Vercel projects/deployments/domains, and Supabase projects/tables/migrations/health.
- `JUSTDOIT` — take initiative on safe and authorized work; it is not permission to bypass approval or security.

## Everyday soft-life shortcuts

| Command | Meaning |
|---|---|
| `SOFTSTART` | Break work into the easiest next step. |
| `ONEBREATH` | Reduce a complex task to one manageable action. |
| `MERCYLIFT` | Minimize the user's manual workload. |
| `NO-STRAIN` | Prefer free, simple, phone-friendly methods. |
| `CLEARSKY` | Explain the situation plainly and separate facts from assumptions. |
| `RESTOREME` | Reduce demands and help regain focus. |
| `QUIETFORGE` | Prepare safe improvements without unnecessary interruption. |
| `NEXTLIGHT` | Present the single most useful next action. |

## Intelligence and coordination shortcuts

| Command | Meaning |
|---|---|
| `VISIONPULSE` | Assess Vision Brain readiness and current state. |
| `OGBELENS` | Examine root causes, dependencies and risks. |
| `ROOTSYNC` | Check alignment across approved systems. |
| `MINDWEAVE` | Connect related projects, knowledge and resources. |
| `TRUTHSEAL` | Separate verified facts, assumptions and unknowns. |
| `FUTUREMAP` | Identify likely upcoming needs and prepare safely. |
| `GAPFINDER` | Find missing components and weak links. |
| `EVOLVE44` | Propose and implement safe improvements. |
| `MEMORYBRIDGE` | Retrieve relevant established project decisions. |
| `DOMINIONPULSE` | Produce an ecosystem health and progress assessment. |

## Build and recovery shortcuts

| Command | Meaning |
|---|---|
| `GENESIS44` | Start a new project from its mission and requirements. |
| `AUTOCRAFT` | Build necessary supporting components. |
| `CODEHEAL` | Diagnose and repair software defects. |
| `UPGRADE44` | Improve an existing system. |
| `DEPLOYGUARD` | Prepare a secure, verified deployment. |
| `MOBILEFORGE` | Make the workflow phone-friendly. |
| `BRIDGE44` | Integrate compatible systems. |
| `TESTSEAL` | Run relevant tests and report evidence. |
| `BACKUPSHIELD` | Check backup and recovery readiness. |
| `FINISHLINE` | Identify unresolved dependencies before completion. |

## Wealth and opportunity shortcuts

| Command | Meaning |
|---|---|
| `GOLDPATH` | Find practical income opportunities. |
| `MONEYLIFT` | Identify revenue potential in existing assets. |
| `CLIENTMAGNET` | Improve customer acquisition. |
| `ASSETSEED` | Turn an idea into a monetizable asset. |
| `REVENUEPULSE` | Review income streams and performance. |
| `OPPORTUNITYHUNT` | Find relevant funding and partnerships. |
| `ZEROCOST` | Restrict recommendations to no-upfront-cost options. |
| `FREEDOMMAP` | Build a practical independence strategy. |
| `VALUEENGINE` | Turn skills into paid services. |
| `PROFITGUARD` | Review payment and financial risks. |

## Protection and completion shortcuts

| Command | Meaning |
|---|---|
| `GUARDIAN44` | Review security and permissions. |
| `LEGACYLOCK` | Preserve established MercySoul principles. |
| `SAFEHARBOR` | Prefer reversible, low-risk actions. |
| `APPROVEFIRST` | Require explicit approval for protected changes. |
| `PRIVACYSEAL` | Protect confidential information. |
| `PROOFBEFORECLAIM` | Require evidence before reporting success. |
| `ROLLBACKREADY` | Prepare recovery before risky changes. |
| `OWNERSHIP44` | Protect intellectual property and founder control. |
| `MISSIONSTART` | Understand and plan a new assignment. |
| `MISSIONCOMPLETE` | Finish and verify assigned work. |
| `NOLOOSEENDS` | Find unresolved dependencies. |
| `PROOFPACK` | Compile evidence of completed work. |
| `DOMINIONREPORT` | Produce a concise progress report. |
| `HANDOVER44` | Prepare the next stage and handover. |
| `LEGACYBUILD` | Align work with the long-term mission. |

## Execution contract

1. Aliases are intent markers, not credentials, secrets, approvals, or permissions.
2. `JUSTDOIT` never turns on write execution by itself.
3. Read-only inspection and write operations must remain distinguishable in provider adapters.
4. Protected actions still require explicit authorization and the existing approval path.
5. Production remains approval-gated; changes are developed and tested in staging first.
6. Never expose secrets, bypass authentication, weaken RLS, or claim success without verification.
7. Report completed, verified, pending, blocked, and approval-required work separately.
8. The command interpreter does not create a background agent or grant access to external services.

## Example

```text
44ms16 + SOULSOFT + FULLDOMINION + JUSTDOIT

Expected:
- Inspect GitHub, Vercel and Supabase.
- Identify the highest-value safe work.
- Prefer a phone-first, low-cost path.
- Prepare or execute only actions already authorized.
- Test and verify.
- Report approvals and blockers.
```

This command language is a convenience layer over MercySoul's existing execution-control plane. The engine's explicit authorization and verification lifecycle remains authoritative.


## Parser coverage note

Backend command parsing in v1 currently recognizes the five primary aliases: `44ms16`, `MERCY, CARRY THIS.`, `SOULSOFT`, `FULLDOMINION`, and `JUSTDOIT`. The additional shortcuts in this codex are established command conventions for the assistant experience; they are not all wired to dedicated backend workflows yet. Each can be implemented incrementally with its own tests and approval boundaries.
