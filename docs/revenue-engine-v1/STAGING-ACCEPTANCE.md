# Revenue Engine v1 — Staging Acceptance Runbook

**Status:** Pre-deployment checklist. This document is not evidence that staging is deployed or payments are enabled.
**Related implementation:** [Revenue Engine v1 pull request](https://github.com/kuyoung44/mercysoul/pull/153)
**Environment:** Dedicated MercySoul staging Vercel project + dedicated `mercysoul-staging` Supabase project only.

## 1. Environment isolation

- [ ] Confirm the Vercel project is the dedicated staging project and its production branch is not `main`.
- [ ] Confirm the Supabase URL belongs to the dedicated staging project.
- [ ] Confirm no production database URL, service-role key, Paystack live key, or production admin token is present in staging.
- [ ] Confirm staging variables are scoped to the staging deployment only.
- [ ] Confirm the staging migration is applied and both `mercysoul_leads` and `mercysoul_orders` have RLS enabled, no browser-facing policies, and service-role-only access.
- [ ] Confirm logs do not print request authorization headers, secrets, full KYC assertions, or payment credentials.

## 2. Required staging configuration

Set values only in the Vercel staging project's protected environment-variable settings. Never commit values or paste them into chat, issues, logs, or screenshots.

| Variable | Staging requirement |
|---|---|
| `SUPABASE_URL` | Dedicated staging project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Dedicated staging service-role key; server-side only |
| `PAYSTACK_SECRET_KEY` | Paystack **test** secret key only |
| `ADMIN_API_TOKEN` | Long, random staging-only bearer token |
| `PAYMENT_IDENTITY_MODE` | `kyc` by default; alternatively `quote_email` only for a service workflow that does not require formal KYC |
| `KYC_SIGNING_SECRET` | Required when identity mode is `kyc`; issued and controlled by a trusted verifier |
| `PAYSTACK_CALLBACK_URL` | Staging callback URL, not the production URL |

The `quote_email` mode is not identity verification. It binds checkout to the email on the founder-approved quote and must not be described as KYC. Do not create a dummy KYC issuer or sign assertions manually to bypass the control.

## 3. Deployment and smoke checks

- [ ] Wait for the Vercel account deployment quota to reset; do not change billing or weaken controls to bypass it.
- [ ] Deploy the Revenue Engine feature branch to the dedicated staging project.
- [ ] Record the deployed commit SHA and confirm it matches the reviewed branch head.
- [ ] Confirm `GET /api/revenue/status` reports only non-sensitive readiness flags and exposes no secret values.
- [ ] Confirm the public services page loads on mobile and desktop.
- [ ] Confirm a valid test enquiry persists in the staging leads table and the response is shown only after persistence is confirmed.
- [ ] Confirm invalid input is rejected and the honeypot does not persist bot content.

## 4. Quote and checkout acceptance tests

- [ ] Unauthenticated quote creation is rejected.
- [ ] A valid staging admin token creates a pending order with the approved server-side NGN amount.
- [ ] Browser-supplied amount changes cannot alter the saved quote amount.
- [ ] Invalid, fractional, zero, negative, and over-limit quote amounts are rejected.
- [ ] A quote that is not approved or is no longer pending cannot be paid.
- [ ] KYC mode rejects missing, invalid, expired, and wrong-subject assertions.
- [ ] If `quote_email` mode is deliberately selected for a non-KYC workflow, checkout uses only the email and amount stored on the approved order; UI and copy do not call this KYC.
- [ ] Paystack test checkout initializes with the exact stored amount in kobo, NGN currency, and unique quote reference.
- [ ] Paystack initialization failure leaves the order unpaid and reports a safe error.

## 5. Webhook and settlement verification

- [ ] A valid Paystack test webhook signature is accepted using the exact raw request body.
- [ ] Missing, malformed, or invalid signatures are rejected.
- [ ] Non-success events are acknowledged without marking an order paid.
- [ ] A successful event triggers independent server-to-server Paystack transaction verification.
- [ ] Amount, currency, customer email, provider status, and reference must all match.
- [ ] Amount, currency, email, or reference mismatch never marks an order paid.
- [ ] Duplicate webhook delivery is idempotent and does not double-credit or duplicate fulfilment.
- [ ] Customer screenshots, browser redirects, and self-reported payment claims never confirm settlement.
- [ ] Provider failure, timeout, and database unavailability leave the order in a safe, reviewable state.

## 6. Customer visibility and operational checks

- [ ] Customer return page displays confirmed only after server-side provider verification.
- [ ] Pending, failed, expired, refunded, and unavailable states are clear and do not instruct a customer to pay again blindly.
- [ ] If the separate tracking page is included in the release, test valid and invalid references and database-unavailable behavior.
- [ ] Payment state and fulfilment state are presented separately; do not imply fulfilment tracking exists until implemented.
- [ ] Mobile layout, keyboard navigation, labels, and accessible status announcements are checked.
- [ ] Record test references and outcomes using synthetic data only; never store card data or secrets in evidence.

## 7. Release decision

Staging is accepted only when all applicable checks above pass, the deployed SHA is recorded, CI is green, database security is rechecked, and an end-to-end Paystack test-mode transaction is independently verified.

Production release is a separate decision requiring explicit founder approval, production-specific credentials and receiving-path verification, backup/recovery readiness, a reviewed change set, and a verified rollback plan. This runbook grants no production authorization.

**Never report a payment rail as live because a UI, source file, or environment-variable name exists. Report only what has been configured and tested.**
