# MercySoul Dominion — 90-Day Public Project Roadmap

**Owner:** Anuoluwapo Adeoye, Founder & Software Engineer  
**Project:** MercySoul Dominion  
**Core technology:** MercySoul OS and MercySoul Vision Brain  
**Origin:** Oyan, Osun State, Nigeria  
**Planning window:** 90 days from approval of this roadmap

This is a forward-looking plan. Items remain planned until their code, tests, and deployment evidence are linked.

## North-star outcome

Create a credible, accessible public technology presence and a small, reproducible Vision Brain demonstration that clearly separates model output, deterministic fallback, planning, and authorized execution.

## Days 1–30 — Identity, clarity, and baseline evidence

- [ ] Create the MercySoul Dominion GitHub organization and reserve a consistent organization handle.
- [ ] Publish the organization profile using the companion profile draft.
- [ ] Link the organization to the founder profile, official website, and public repositories.
- [ ] Publish a repository index that distinguishes public products, demos, and engineering source.
- [ ] Audit Vision Brain request flow and map each stage to source files and tests.
- [ ] Record baseline CI status for the exact commit being documented.
- [ ] Publish a concise capability matrix: designed, implemented, tested, live-verified, or planned.

**Exit evidence:** public organization profile, repository index, source-linked architecture, and a baseline CI run.

## Days 31–60 — Demonstration and verification

- [ ] Build or refine a mobile-first, response-only Vision Brain demo.
- [ ] Show request → analysis → plan → guard → user review → response.
- [ ] Clearly label live model mode versus deterministic sample/fallback mode.
- [ ] Keep provider credentials server-side and validate bounded input.
- [ ] Add tests for input validation, provider errors, fallback labeling, and safety boundaries.
- [ ] Capture a short mobile walkthrough and link it to the tested commit.
- [ ] Verify any live deployment against its source commit before describing it as live.

**Exit evidence:** reproducible demo, test run, walkthrough, and deployment/source mapping where applicable.

## Days 61–90 — Adoption and sustainability

- [ ] Publish two or three focused technical case studies with reproducible evidence.
- [ ] Identify one narrow customer problem that can be solved with a bounded AI workflow.
- [ ] Prepare a small service/demo offer with scope, deliverables, exclusions, and transparent pricing.
- [ ] Invite feedback from relevant developer and founder communities.
- [ ] Track qualified conversations, demo usage, feedback, and any paid outcomes.
- [ ] Prepare an evidence pack for suitable grants, accelerators, collaborators, and sponsors.

**Exit evidence:** case studies, documented user feedback, a defined offer, and a tracked opportunity pipeline.

## Public status vocabulary

| Status | Meaning |
|---|---|
| Planned | Described as a future task; not implemented |
| Designed | Architecture or specification exists |
| Implemented | Source code exists in a named commit |
| Tested | A named test command or CI run passed for a named commit |
| Live-verified | The deployed environment was checked against a named source commit |
| Blocked | A dependency or unresolved issue prevents completion |

## Operating rules

- No approval = no execution for consequential actions.
- Model output cannot authorize its own tool calls or external mutations.
- External messages, publishing, production changes, deployments, merges, payments, and database mutations require explicit founder approval.
- Never publish secrets, tokens, private user data, or unverified claims.
- Keep roadmap checkboxes unchecked until evidence exists.
- Prefer a small, reliable demonstration over broad claims of autonomy.

## Monthly proof loop

**BUILD → TEST → RECORD → REVIEW → PUBLISH WITH APPROVAL → LEARN**

The roadmap is successful when a reviewer can follow the links from a public claim to its source, test evidence, and deployment record without relying on promotional language.
