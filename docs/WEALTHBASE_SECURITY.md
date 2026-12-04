# WealthBase security boundary

## Implemented safeguards (development branch)

- Explicit actor roles: owner, finance_admin, read_only; owner-only approval and audit writes.
- Strict personal/business scope validation.
- Recursive redaction of common credential, payment-card, and bank-account-like field names.
- In-memory append-only hash-linked audit log with integrity verification.
- Action-specific approval records with actor binding and bounded expiry.
- Approval acknowledgement is not execution; it returns `execution: NOT_PERFORMED`.
- No bank, payment, email, publishing, deployment, or production database integration.

## Important limitations

This is an application-level safety boundary, not a complete security seal. Actor objects must be created by a trusted authenticated host; callers must not be allowed to self-assign roles. The audit log and approvals are in-memory and disappear on restart. A hash chain detects accidental or unsophisticated modification but is not tamper-proof against an attacker who can rewrite process memory or storage. Redaction is defence-in-depth, not permission to submit secrets.

Before production use, independently implement and review: authenticated identity and server-side role lookup, durable encrypted storage, key management, database row-level security, rate limiting, CSRF/origin protections, backups and restore tests, monitoring, dependency scanning, and a separate transaction execution service with idempotency and dual confirmation. No production financial data should be entered until these controls are verified.
