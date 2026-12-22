# MERCYSOUL DOMINION — COMMAND CENTRE

## SOVEREIGNTY 02
**A founder-controlled operating system for assets, decisions, revenue, and evidence.**

- **Status:** Architecture proposal — not yet implemented or deployed
- **Version:** 0.1.0
- **Parent governance:** [Sovereignty 01 Independent Mode](SOVEREIGNTY_01_INDEPENDENT_MODE.md)
- **Repository:** `kuyoung44/mercysoul`
- **Founder:** Anuoluwapo Adeoye

## 1. Purpose

Sovereignty 02 converts the Independent Mode charter into a practical, mobile-first command centre. It should help the Founder answer five questions at any time:

1. What does MercySoul own or have documented rights to use?
2. What is working, broken, pending, or unverified?
3. What decisions or approvals are waiting?
4. Where can lawful revenue come from, and what has actually been earned?
5. What evidence proves each reported achievement?

The command centre is an operational dashboard and control surface. It is not a claim of legal sovereignty over external services, nor a substitute for the controls of GitHub, Vercel, Supabase, Paystack, or other providers.

## 2. Non-negotiable operating rules

- Founder authority applies to MercySoul-controlled assets and decisions, within applicable law, contracts, and third-party permissions.
- Read-only inspection and draft preparation may proceed within granted access.
- No production deployment, protected-branch merge, public publication, payment, spending, contract, credential/access change, or destructive data operation without specific authorization.
- No secret, API key, private token, password, recovery code, or payment credential may be displayed in the dashboard.
- A generated plan is not an approval. An approval is not proof of successful execution.
- Every consequential action must have a target, scope, actor, approval record, result, and timestamp.
- Unknown, stale, failed, or unverified states must be displayed honestly.
- The system must remain usable from a mobile browser and degrade safely when integrations are unavailable.

## 3. Command-centre modules

### A. Founder overview

A concise home screen showing:
- system health and last successful check;
- open work and blocked work;
- approvals awaiting the Founder;
- verified revenue and unpaid invoices, if connected and supported by records;
- recent changes and incidents;
- evidence gaps requiring attention.

Every metric must show its source and freshness. Do not manufacture visitor earnings, balances, customer counts, uptime, or success rates.

### B. Asset and intellectual-property register

Track each asset as a record with:
- stable asset ID and name;
- type: repository, domain, website, application, brand, artwork, document, dataset, account, or contract;
- owner or rights holder as actually documented;
- source URL or provider reference;
- license, permission, or agreement reference;
- sensitivity classification;
- backup/export location and last verified recovery test;
- status: proposed, active, paused, retired, or disputed;
- evidence link and last review date.

Do not label an asset “owned” merely because it is visible or accessible. Distinguish ownership, license, delegated access, and third-party dependency.

### C. Project and service health

Track each MercySoul project with:
- repository and deployment URL;
- current branch/commit where available;
- environment classification (local, preview, production);
- last known build/test/deployment evidence;
- integration status and last successful check;
- known risks, incidents, and next action.

Health states: **healthy**, **degraded**, **blocked**, **unknown**. Unknown is not healthy. A source file or passing unit test alone does not prove a production service is healthy.

### D. Approval queue

Each proposed consequential action must include:
- action ID and requester;
- exact target and environment;
- proposed operation and reason;
- expected impact and reversibility;
- cost or financial exposure, if any;
- permissions required;
- validation and rollback plan;
- expiry time for the approval;
- decision: pending, approved, rejected, expired, executed, failed, or rolled back.

Approval must be action-specific. No blanket approval for unrelated future actions. The Founder should be able to reject or revoke a pending approval.

### E. Revenue and finance ledger

Start with transparent records, not speculative automation:
- service catalogue and approved prices;
- customer/project quote references;
- invoice and payment status;
- gross receipts, fees, refunds, and net receipts when source records support them;
- recurring costs and due dates;
- reconciliation timestamp and source.

Paystack integration must use server-side verification and idempotent webhook handling. Never trust a browser-supplied amount or mark an invoice paid from a redirect alone. Keep checkout disabled until configuration, test-mode verification, webhook validation, and explicit production authorization are complete.

Visitor monetization must be based on a real, disclosed model (for example, paid services, approved digital products, or a clearly identified advertising partner). A visit does not automatically create a coin, balance, or payable revenue. Do not fabricate earnings or mislead visitors.

### F. Evidence and activity journal

For each material claim, store:
- claim or milestone;
- evidence type and exact source;
- date observed;
- verifier;
- status: proposed, implemented, tested, deployed, independently confirmed;
- limitations and expiry/freshness where relevant.

The activity journal records actor, action, target, decision/approval reference, result, timestamp, and correlation ID. Do not store secrets or unnecessary personal data in logs.

### G. Recovery and continuity

Maintain documented runbooks for:
- repository recovery and protected-branch restoration;
- website rollback;
- database backup and restore;
- credential rotation and access revocation;
- payment incident response;
- provider outage and export/migration.

A recovery procedure is only “tested” after a recorded restore or rollback exercise. Prefer portable exports and documented replacement paths.

## 4. Proposed architecture

Use the existing MercySoul OS architecture where it fits; inspect current source before introducing parallel systems.

- **Presentation:** responsive, accessible, mobile-first command-centre interface.
- **Application API:** authenticated server-side routes; never expose privileged provider credentials to the browser.
- **Policy gate:** explicit action classification, authorization checks, and deny-by-default behavior for consequential operations.
- **Persistence:** durable database records with migrations, backups, and row-level access controls where Supabase is used.
- **Provider adapters:** narrow interfaces for GitHub, Vercel, Supabase, and Paystack; integrations remain optional and independently revocable.
- **Audit journal:** append-oriented records for approvals and material actions, with privacy-aware retention.
- **Monitoring:** scheduled or on-demand checks with source timestamps and bounded retry behavior.

Do not introduce a new database, queue, agent framework, or paid service until the existing architecture and cost implications have been inspected.

## 5. Suggested core data records

Initial logical entities:

- `assets`: asset identity, type, rights basis, status, evidence reference.
- `projects`: project identity, repository, environment, owner, health summary.
- `health_checks`: source, observed status, details, checked_at.
- `proposals`: requested action, target, impact, reversibility, status.
- `approvals`: proposal ID, approving founder identity, scope, decision, expiry.
- `action_runs`: proposal ID, executor, start/end, result, verification evidence.
- `ledger_entries`: quote/invoice/payment/refund/cost entries with source references.
- `evidence_records`: claim, evidence URL/reference, verification level, observed_at.
- `audit_events`: actor, event, target, approval reference, result, timestamp.

These are logical models, not a deployed schema. Define ownership, access policies, retention, indexes, and migrations before implementation.

## 6. Delivery sequence

### Phase 0 — Inspect and baseline
- Map existing routes, UI framework, auth, database clients, environment variables, test conventions, and deployment configuration.
- Identify existing approval and audit code to reuse.
- Record security and persistence gaps; do not expose secrets in reports.

**Exit condition:** a source-linked implementation plan with confirmed file paths and no duplicate control plane.

### Phase 1 — Read-only command centre
- Build the mobile-first overview from verified repository and service metadata.
- Add project registry and health states.
- Add evidence links and freshness indicators.
- Keep all external actions disabled.

**Exit condition:** dashboard displays accurate data, handles missing integrations, and passes accessibility and automated tests.

### Phase 2 — Asset register and evidence journal
- Add asset records, rights basis, source links, and evidence status.
- Add audit-friendly activity history.
- Enforce authenticated access and least privilege.

**Exit condition:** asset and evidence records persist securely and can be exported.

### Phase 3 — Approval workflow
- Add proposal creation, founder decision, expiry, revocation, and audit events.
- Test deny-by-default and scope mismatch cases.
- Keep execution adapters disabled until individually reviewed.

**Exit condition:** no consequential operation can run without a matching, unexpired approval.

### Phase 4 — Revenue ledger and Paystack verification
- Add service catalogue, quotes, invoices, and reconciliation.
- Validate amounts server-side and verify payment events.
- Start in test mode; do not enable live checkout until separately authorized.

**Exit condition:** test transactions reconcile correctly, duplicate webhooks are safe, refunds and failures are represented accurately, and production activation has a documented approval.

### Phase 5 — Recovery and controlled integrations
- Add read-only provider monitoring first.
- Add only narrowly scoped action adapters after policy and rollback tests.
- Run backup restore and deployment rollback exercises.

**Exit condition:** recovery evidence exists and every external mutation is gated, logged, and verified.

## 7. Security and quality acceptance criteria

Before release:
- authentication and authorization are enforced server-side;
- no secrets appear in client bundles, logs, screenshots, or public responses;
- database policies prevent unauthorized cross-user access;
- input validation and rate limits protect write endpoints;
- CSRF/session protections match the chosen authentication design;
- audit records cannot be silently rewritten by ordinary users;
- approval checks bind to exact action, target, environment, and expiry;
- replay, duplicate webhook, timeout, and partial-failure cases are tested;
- automated tests and dependency/security checks are run and their actual results recorded;
- mobile layout, keyboard access, and screen-reader labels are checked;
- deployment is treated as a separate approval from code merge.

## 8. First implementation task

The first engineering task is **Phase 0: inspect the existing application and map the actual architecture**. Do not start by adding a second dashboard, database, or agent. Identify the current entry points and existing approval controls, then implement the smallest read-only overview that reuses them.

## 9. Completion standard

Sovereignty 02 is not complete because a document or dashboard exists. It is complete incrementally when its records are accurate, access is controlled, approval boundaries are enforced, revenue is reconciled against real provider records, recovery is tested, and each claimed capability has verifiable evidence.

---

**Operating principle:** Control what MercySoul owns. Verify what it uses. Approve what it changes. Record what it does. Prove what it claims.
