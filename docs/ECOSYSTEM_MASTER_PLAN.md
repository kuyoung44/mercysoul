# MercySoul Dominion — Ecosystem Master Plan

**Identity:** MercySoul Dominion  
**Vision:** 44MS16 VISION  
**Tagline:** I'm the soul in soul.  
**Governing principle:** Fi Ìlànà gbé mi ró — Let principle and discipline uphold me.  
**Founder:** Anuoluwapo Adeoye  
**Status:** Active architecture plan; implementation and deployment claims require separate evidence.

## 1. Mission

Build an independent, portable, accessible digital ecosystem for creative work, responsible AI, knowledge, useful software, and honest revenue. The ecosystem must be useful beyond its founder while remaining accountable to lawful ownership, user consent, privacy, security, and documented authority.

## 2. Product hierarchy

1. **MercySoul Dominion** — parent identity, public entry point, governance, and product family.
2. **Vision Brain** — intelligence interface for understanding requests, producing plans and creative/technical outputs, and coordinating approved capabilities.
3. **44MS16 VISION** — principles, long-term direction, standards, and decision framework.

Product modules sit beneath this hierarchy and must not create competing parent identities.

## 3. Canonical platform map

| Layer | Responsibility | Preferred foundation |
|---|---|---|
| Public web | Brand, product discovery, documentation, contact | Existing GitHub repository and Vercel project |
| Intelligence | Request interpretation, structured responses, provider adapters | Existing Vision Brain and MercySoul OS code |
| Governance | Scope checks, approval, audit, verification, recovery | Existing governance and authorization modules |
| Creative studio | AI-assisted art, design, brand assets, portfolios | Separate module with explicit content and rights controls |
| Knowledge | Guides, learning resources, publications | Versioned content in the repository initially |
| Digital products | Useful downloads, tools, and scoped services | Add only after a validated customer need |
| Data | Minimal operational records and user-requested persistence | Add a database only when a real feature requires it |
| Operations | Source control, CI, deployment, monitoring, backups | GitHub + existing Vercel team |

## 4. Architecture rules

- Prefer a modular monolith until real scale or team boundaries justify service separation.
- Keep public web, intelligence, governance, and product modules separated by clear interfaces.
- Provider integrations must be replaceable adapters; no provider is the source of authorization.
- Keep secrets server-side. Never commit API keys, passwords, recovery codes, identity numbers, or private tokens.
- Treat model output and external content as untrusted input.
- Default public demos to response-only behavior. No autonomous payments, publishing, messaging, account changes, deployments, or destructive operations.
- Minimize personal data. Do not add accounts, tracking, or persistent memory without a documented need, clear notice, and appropriate controls.
- Keep content, assets, data, and deployment instructions portable.

## 5. Execution and release protocol

RECEIVE → ASSESS → VERIFY → PROPOSE → AUTHORIZE → EXECUTE → VERIFY RESULT → RECORD

A general build request authorizes scoped development work, not spending, external publication, production deployment, DNS changes, credential rotation, destructive actions, or financial commitments.

For consequential changes, record:
- action and target;
- reason and scope;
- authorizing party and approval reference;
- source commit and environment;
- tests and verification result;
- rollback or recovery path.

Report a feature as **designed**, **implemented**, **tested**, **preview deployed**, or **production verified** only when evidence supports that exact status.

## 6. Phased delivery

### Phase 0 — Inventory and control
- Inventory GitHub repositories, Vercel projects, domains, integrations, and actual owners.
- Identify duplicate projects and deployment targets.
- Select one canonical public website project and one production branch.
- Record environment-variable names without exposing their values.
- Confirm domain registration, DNS authority, and current routing before any domain change.

**Exit condition:** an evidence-backed asset map and one approved production target.

### Phase 1 — Public foundation
- Establish the mobile-first MercySoul Dominion homepage.
- Publish the identity, principles, founder-approved story, product directory, and contact path.
- Add clear links to the engineering portfolio and Vision Brain demo.
- Add accessibility, metadata, sensible performance limits, and error handling.

**Exit condition:** a visitor can understand the institution, navigate its work, and distinguish live products from prototypes.

### Phase 2 — Vision Brain
- Deliver a response-only public demo.
- Separate demo/sample output from verified provider output.
- Add bounded input validation, rate limiting, server-side provider calls, and clear failure states.
- Add approval gates before any future tool can mutate external state.

**Exit condition:** repeatable tests prove the declared demo behavior and its limitations.

### Phase 3 — Creative and knowledge products
- Publish a curated creative portfolio and rights-aware asset workflow.
- Publish useful knowledge resources.
- Interview prospective users and validate demand before building paid features.

**Exit condition:** at least one useful offering has clear scope, delivery method, ownership, and customer feedback.

### Phase 4 — Revenue and operations
- Offer defined creative, design, website, and automation services.
- Publish transparent pricing and terms only after scope and delivery costs are validated.
- Add payment processing only after explicit authorization, provider review, and security checks.
- Track inquiries, conversion, delivery, refunds, and support without collecting unnecessary data.

**Exit condition:** a tested, lawful customer journey with auditable delivery and financial records.

### Phase 5 — Scale and continuity
- Add persistence, background jobs, or separate services only when justified by measured demand.
- Test backup, restore, export, incident response, and recovery procedures.
- Document maintainer access and handover procedures.
- Review provider cost, usage limits, and portability quarterly.

**Exit condition:** another authorized maintainer can operate and recover the system using documented procedures.

## 7. Zero-budget operating constraints

- Prefer existing accounts, repositories, and free tiers.
- Do not create a paid subscription or incur usage charges without explicit approval.
- Do not promise free-tier capacity, uptime, or unlimited AI usage.
- Keep the first public experience lightweight and usable on mobile data.
- Use static content and server-rendered pages where they reduce bandwidth and operational complexity.
- Make third-party integrations optional and disclose their limits.

## 8. Initial system-of-record decisions

- Canonical source repository: kuyoung44/mercysoul (subject to founder confirmation as the sole canonical repository).
- Default branch observed: main.
- Vercel team observed: mercy-soul (Hobby plan at inspection).
- Existing Vercel project observed: mercysoul, linked to the canonical repository.
- Existing production deployment observed as READY at inspection; this does not certify application health or custom-domain readiness.
- Intended primary domain: mercysoul.si; registration, ownership, DNS, and project attachment remain unverified.
- Existing related repositories and Vercel projects must be inventoried before consolidation. Do not delete or archive duplicates without a reviewed dependency map and explicit approval.

## 9. First 10 engineering tasks

1. Inventory all related GitHub repositories and their roles.
2. Inventory Vercel projects, domains, production aliases, and deployment history.
3. Verify the current public website routes and mobile experience.
4. Map existing Express entry points and static/public assets.
5. Run the repository's documented checks in a controlled environment.
6. Review dependency health and Node.js runtime compatibility.
7. Confirm the Vision Brain demo's actual runtime mode and safety boundaries.
8. Publish one clear product directory and evidence index.
9. Establish a lightweight issue/backlog and release checklist.
10. Verify the custom domain before proposing any DNS or routing change.

## 10. Definition of done

A release is complete only when the source change is reviewed, tests are recorded, security and privacy boundaries are checked, deployment status is verified for the intended environment, the public result is inspected, and a recovery path is documented.

**Operating rule:** PRESSURE → HOLD. UNVERIFIED → ZERO EXECUTION. SAFE & AUTHORIZED → PROCEED. VERIFY → RECORD.
