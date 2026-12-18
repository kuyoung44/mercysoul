# MercySoul Dominion — Income Portfolio

Mobile-first service portfolio with Vercel Node.js Functions for enquiry capture, Paystack hosted checkout, transaction verification and signed webhook handling.

## Current status
- Portfolio and indicative service packages: implemented.
- Vercel API routes: added under `api/` and aligned with the current Vercel preview host.
- Enquiry API: requires the Supabase migration and encrypted server-side credentials.
- Paystack hosted checkout: requires a verified Paystack business account and test secret key.
- Payment verification: checks provider success, NGN currency and exact amount against the stored order.
- Signed Paystack webhook: validates HMAC-SHA512 and checks amount/currency before updating an order.
- Automatic tracking: successful payments update `mercysoul_orders` with paid status, provider transaction ID and timestamp. View the private records in the Supabase Table Editor after applying the migration.
- Live payments: intentionally not enabled. Test first.

## Deploy / preview on Vercel
1. Use the separate Vercel project `mercysoul-income-portfolio`.
2. Root directory: `income-portfolio`.
3. Connect the feature branch `feature/mercysoul-income-portfolio-2026-12-13` for Preview deployments.
4. No build command is required for the static HTML site.
5. The `api/` directory contains Vercel Node.js Functions. The older `functions/` directory is retained for the Cloudflare Pages-compatible implementation, but Vercel uses `api/`.
6. Keep all credentials out of GitHub and browser code. Add them as encrypted Vercel environment variables for Preview only while testing.

Do not merge this feature branch into the existing MercySoul OS production branch without review and explicit approval.

## Supabase setup
Target project: MercySoul-os (project ref `clxkaxoobtlmofiugwvf`).
1. Review and apply `supabase/migrations/202612130001_mercysoul_commerce.sql` to this exact project only.
2. Confirm `mercysoul_leads` and `mercysoul_orders` exist and RLS is enabled.
3. Confirm browser roles have no table privileges. The service-role key is used only by server-side functions.

Dashboard: https://supabase.com/dashboard/project/clxkaxoobtlmofiugwvf

## Vercel encrypted environment variables
Add these in the Vercel project Settings → Environment Variables. Set Preview first; do not enable Production until tests pass:
- `SUPABASE_URL` = `https://clxkaxoobtlmofiugwvf.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = the server-side secret key from this Supabase project
- `PAYSTACK_SECRET_KEY` = Paystack test secret key while testing

Use Encrypted/Sensitive type. Never use a `NEXT_PUBLIC_` prefix. Never paste secret values into ChatGPT, GitHub, website files or screenshots. Redeploy the Preview after adding secrets.

## Paystack settlement account and webhook
- In the verified MercySoul Paystack account, set the settlement bank account to the founder's verified GTBank account. Confirm the account name and number inside Paystack before saving. The bank details must not appear on the public website or in GitHub.
- Start with Paystack Test Mode and test keys.
- Configure the webhook URL in Paystack as `https://YOUR-VERCEL-PREVIEW-DOMAIN/api/paystack-webhook` while testing. Replace it with the final production domain only after production is explicitly approved.
- The webhook verifies the `x-paystack-signature` HMAC-SHA512 against the encrypted Paystack secret. Do not disable signature verification.
- Paystack transfers settlements according to its account verification, settlement schedule and fees; website code cannot directly change a bank settlement destination.

## Payment behavior
- Browser sends only service ID, customer name and email.
- Server calculates a 50% indicative deposit from its own catalogue. Browser-supplied prices are ignored.
- Server creates a pending order, initializes hosted checkout and returns the provider URL.
- On return, server verifies the transaction and checks success, NGN currency and exact amount before marking the order paid.
- The signed webhook also records a successful transaction if the customer does not return to the website.
- A successful redirect alone never marks an order as paid.
- Only pay after written scope and amount agreement. The catalogue prices are suggested starting points; confirm the actual quote before accepting a deposit.

## Manual test checklist
- [ ] Homepage and mobile layout load.
- [ ] Enquiry endpoint returns a clear 503 until database migration and secrets are configured.
- [ ] Enquiry submission creates a lead in `mercysoul_leads`.
- [ ] Checkout returns a clear 503 until secrets and migration are configured.
- [ ] Test-mode checkout creates one pending order and redirects to Paystack.
- [ ] Successful test transaction is verified and updates exactly one matching order to paid.
- [ ] Valid signed webhook is accepted; invalid signatures are rejected.
- [ ] Failed, mismatched-amount or non-NGN transactions never mark an order paid.
- [ ] Payment reference, transaction ID and paid timestamp appear in the private Supabase order record.
- [ ] No secret or bank details appear in browser code, GitHub or logs.

Prices are suggested starting prices, not a guarantee of scope or delivery. Confirm deliverables, schedule, revisions, hosting, third-party subscriptions, balance payment and refund terms in writing before collecting a deposit. Paystack transaction fees and paid services are not free.
