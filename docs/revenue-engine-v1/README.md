# MercySoul Revenue Engine v1

Status: staging implementation; production activation is blocked pending isolated staging infrastructure and secret verification.

## Scope

- Public service enquiries are validated and persisted to `mercysoul_leads` using server-only Supabase credentials.
- Quote/order creation is restricted to an authenticated administrator. The amount is supplied by the authorized quote issuer, never trusted from a public browser.
- Paystack initialization uses the stored server-side order amount in kobo.
- Payment confirmation is based only on Paystack's server-to-server verification API and exact matching of transaction status, amount, currency, and customer email.
- Paystack webhook signatures use HMAC-SHA512 over the original request bytes and timing-safe comparison.
- Payment initialization is fail-closed unless a signed, unexpired KYC assertion is valid and its subject matches the quoted customer's email.
- The customer cannot mark an order paid by uploading a screenshot or submitting a claim.

## Existing database contract verified read-only

`mercysoul_leads`: name, email, company, service_interest, budget, message, status, created_at. RLS is enabled. Lead status values: new, in_progress, closed.

`mercysoul_orders`: reference, service_id, service_name, customer_name, customer_email, amount_ngn, amount_kobo, currency, status, paystack_access_code, paystack_transaction_id, metadata, created_at, paid_at. RLS is enabled. Order status values: pending, paid, failed, refunded. Currency is NGN and amount_kobo must equal amount_ngn * 100.

No schema migration is required for this first implementation.

## API

- `POST /api/revenue/leads` — public enquiry intake; server validates and saves it.
- `GET /api/revenue/status` — non-sensitive readiness flags only.
- `POST /api/revenue/quotes` — administrator only; requires `Authorization: Bearer ADMIN_API_TOKEN`; creates a pending order with approved quote metadata.
- `POST /api/revenue/checkout` — initializes Paystack from the saved quote reference; requires a signed KYC assertion.
- `POST /api/revenue/paystack/webhook` — verifies Paystack signature and then verifies the transaction with Paystack's API.
- `GET /api/revenue/paystack/return?reference=...` — server-to-server verification for the customer return page.

## Required deployment secrets

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never NEXT_PUBLIC)
- `PAYSTACK_SECRET_KEY` (test key in staging, live key only after approval)
- `KYC_SIGNING_SECRET`
- `ADMIN_API_TOKEN`
- Optional: `PAYSTACK_CALLBACK_URL`

Do not copy production secrets into staging. Do not enable live Paystack keys in preview deployments.

## Release gates

1. Create a dedicated Supabase staging project and isolated Vercel preview environment.
2. Apply and verify the existing schema in staging; confirm RLS and private service-role access.
3. Configure Paystack test keys and a real KYC assertion issuer in staging.
4. Run unit and integration tests for lead persistence, quote authorization, checkout, bad webhook signatures, mismatched amounts/currency/email, duplicate callbacks, and payment status idempotency.
5. Verify the staging checkout end-to-end with Paystack test mode.
6. Review Supabase security/performance advisors and Vercel preview logs.
7. Founder approves a separate production release. No production mutation is part of this PR.
