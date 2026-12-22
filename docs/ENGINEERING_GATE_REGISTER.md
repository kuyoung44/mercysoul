# MercySoul Dominion — Live Engineering Gate Register

**Register version:** 1.0.0  
**Repository:** https://github.com/kuyoung44/mercysoul  
**Current implementation PR:** https://github.com/kuyoung44/mercysoul/pull/143  
**Mode:** Read-only, evidence-led; no production or external mutations.

## Operating rules

- Status is derived from criterion states: any BLOCKED criterion makes its gate BLOCKED; all VERIFIED criteria make it PASSED; all PENDING criteria make it NOT_STARTED; otherwise IN_PROGRESS.
- A VERIFIED criterion must have at least one evidence reference.
- A PASSED gate requires every criterion VERIFIED with evidence and a named accountable assignee.
- Anuoluwapo Adeoye is the named institutional accountable owner and Founder / System Owner. Technical delivery assignees remain unassigned until a named engineer is explicitly designated; the founder is not represented as a staffed engineering team.
- The Founder / System Owner is the final authority for release-specific approval. This is not a blanket execution authorization.
- The register is read-only in the Command Centre. Changes are version-controlled and reviewed; this implementation does not create or approve operational records.

## Current baseline — 18 December 2026

| Gate | Accountable role | Named assignee | Status | Current blocker |
|---|---|---|---|---|
| G1 Durability | Backend / Database Engineer | Unassigned | BLOCKED | Deployed REST persistence and restore drill outstanding |
| G2 Security | Security Engineer | Unassigned | BLOCKED | Two existing SECURITY DEFINER warnings under review |
| G3 Health | DevOps / SRE Engineer | Unassigned | BLOCKED | Deployed endpoint verification outstanding |
| G4 Command Centre | Frontend / Platform Engineer | Unassigned | BLOCKED | Preview authentication and browser verification outstanding |
| G5 Governance | Platform Architect / Governance Engineer | Unassigned | NOT_STARTED | End-to-end lifecycle evidence not attached |
| G6 Integration | Integration / DevOps Engineer | Unassigned | BLOCKED | Vercel preview rate limit and rollback verification |
| G7 Revenue | Payments / Backend Engineer | Unassigned | BLOCKED | Paystack sandbox checkout not configured |
| G8 Production | Engineering Lead / Release Manager | Unassigned | BLOCKED | Prerequisite gates not passed; release not authorized |

## Evidence baseline

- PR #143 contains the read-only Command Centre implementation and verification notes.
- GitHub Actions provides CI evidence, including the recorded 132/132 passing test result.
- PR #143 reports Supabase MercySoul-os is ACTIVE_HEALTHY; the two new tables have RLS enabled with no client policies; required service-role grants were inspected; and a database-level heartbeat upsert followed by separate SELECT returned the same probe UUID.
- PR #143 also reports Vercel build-rate-limit; no preview deployment or live browser/API authentication test is confirmed.
- Two existing Supabase warnings for callable public.is_admin() and public.is_staff() SECURITY DEFINER functions remain under review.
- Event and pending-approval source counts were zero at the recorded baseline. Empty queues are not evidence that all governance work is complete.

## Automated integrity checks

Run: npm run gates:check

The check validates status vocabulary, evidence requirements and the rule that no gate can be marked PASSED unless every criterion is VERIFIED with evidence and a named assignee. It validates the honesty and structure of the register; it does not replace underlying engineering tests, deployment checks, security review, backup drills or human approval.

## Release rule

Production remains unauthorized until G1–G7 are PASSED, production smoke/recovery checks are evidenced, and the Founder approves the exact commit, environment and release scope.
