# MercySoul Paystack checkout — preview-first setup

## Payment model

- The founder issues a written quote only after the service scope and price are agreed.
- The customer pays only the amount stored in the server-side \`mercysoul_orders\` row. The browser cannot set or change the amount.
- The customer enters a quote reference on \`/pay.html\`; the server initializes Paystack using the stored email, NGN amount in kobo, and reference.
- Card and bank details are entered only on Paystack-hosted checkout. MercySoul does not collect card data.
- A callback is not treated as proof. The server verifies the reference with Paystack and checks successful status, exact amount, currency, and reference.
- Webhooks validate the raw request body signature, verify the transaction again, and update only a pending order. Repeated events are idempotent.
- Orders are held in the existing \`public.mercysoul_orders\` table. Its unique reference and amount consistency constraints are used. RLS is enabled and no public policies exist; the server uses the service-role key only.
- No payment status, fulfilment, or Soul Coin cash value is trusted from the browser.

## Preview environment variables

Add these as **Preview-only**, scoped to branch \`feat/paystack-secure-checkout-preview-2026-12-17\` in Vercel:

- \`PAYSTACK_SECRET_KEY\`: Paystack test secret key beginning \`sk_test_\`.
- \`PAYSTACK_WEBHOOK_SECRET\`: Paystack test webhook signing secret beginning \`whsec_\`.
- Existing server-side Supabase variables must also be available to this branch: \`SUPABASE_URL\`, \`SUPABASE_SERVICE_ROLE_KEY\`, \`ADMIN_API_TOKEN\`.

Do not paste secret values into chat, source files, GitHub, browser code, or logs. The preview runtime now boots without the production-only AI/admin credentials; protected quote creation remains locked until a branch-specific admin token and Supabase service-role key are set. Never add the live Paystack key to a preview deployment. The application refuses a live key outside the production environment and refuses a test key in production.

## Paystack dashboard — test mode

Set the test webhook URL to:

\`https://<this-preview-host>/api/payments/paystack/webhook\`

Use the exact ready preview hostname shown in the Vercel deployment. Generate a test webhook signing secret in Paystack Developers → API configuration. Keep the test and live secrets separate.

## Issue an approved quote

Call the admin-only endpoint from a trusted owner environment. Do not expose the admin token in a public page.

\`\`\`http
POST /api/payments/quotes
Authorization: Bearer <ADMIN_API_TOKEN>
Content-Type: application/json
\`\`\`

\`\`\`json
{
  "serviceId": "business-website",
  "serviceName": "Business website — agreed scope",
  "customerName": "Customer name",
  "customerEmail": "customer@example.com",
  "amountNgn": 75000
}
\`\`\`

The response contains a unique reference and a shareable \`/pay.html?reference=...\` link. Only issue the quote after the customer has accepted the written scope, amount, timeline, and payment milestone.

## Test sequence

1. Confirm \`GET /api/payments/status\` reports \`environment: test\` and \`checkoutEnabled: true\`.
2. Issue a small test quote, not a live customer invoice.
3. Open the returned payment link and confirm the service and amount.
4. Complete a Paystack test payment using Paystack's current test-mode instructions.
5. Confirm the callback displays a verified payment only after server verification.
6. Confirm the order becomes \`paid\` once, even if the webhook is delivered more than once.
7. Test a failed/abandoned payment and a mismatched amount/reference; neither may mark an order paid.
8. Verify that invalid webhook signatures return 401 and that the server never returns secret values.

## Production activation — not part of this preview

Production payments remain disabled until the founder explicitly approves activation, Paystack live account status is verified, live keys and a separate live webhook signing secret are configured as Production-only Vercel secrets, the production webhook URL is registered, and a real low-value test is agreed. Do not merge or enable production payments merely because preview tests pass.
