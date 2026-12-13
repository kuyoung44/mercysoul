# MercySoul Dominion — Income Portfolio

Mobile-first service portfolio with static HTML/CSS/JavaScript and Cloudflare Pages Functions for enquiry capture, Paystack hosted checkout, transaction verification and signed webhook handling.

## Current status
- Portfolio and indicative service packages: implemented.
- Enquiry API: implemented; requires the Supabase migration and server-side credentials.
- Paystack hosted checkout: implemented; requires an approved Paystack account and secret key.
- Payment verification: checks provider success, NGN currency and exact amount against the stored order.
- Signed Paystack webhook: validates the HMAC-SHA512 signature and independently checks amount/currency before updating an order.
- Live deployment and live payments: not enabled by this repository change. Configure and test before accepting customer payments.

Never expose the Paystack secret or Supabase service-role key in browser code, GitHub files, build logs or public environment variables. The site does not collect or store card data.

## Deploy with Cloudflare Pages
1. Sign in to Cloudflare and open Workers & Pages.
2. Create a Pages project and connect GitHub repository kuyoung44/mercysoul.
3. Select branch feature/mercysoul-income-portfolio-2026-12-13 for the first preview.
4. Set Root directory to income-portfolio.
5. Leave Build command blank.
6. Set Build output directory to .
7. Deploy a preview first and test it before adding a custom domain.
8. Choose the production branch and domain intentionally. Do not merge this feature branch into the existing MercySoul OS production branch without review.

The functions directory must remain at the Pages project root. The _routes.json file limits Function invocation to /api/* so static page requests are served as assets.

## Supabase setup
Target project: MercySoul-os (project ref clxkaxoobtlmofiugwvf).
1. Open the SQL Editor for the correct Supabase project.
2. Review and apply supabase/migrations/202612130001_mercysoul_commerce.sql.
3. Confirm mercysoul_leads and mercysoul_orders exist and RLS is enabled.
4. Confirm anon and authenticated have no table privileges. The service-role key is used only by Pages Functions.

Do not apply the migration to a different project. Do not disable RLS.

## Cloudflare Pages secrets
In Pages project Settings → Variables and Secrets, add these as encrypted runtime secrets for Preview and Production as appropriate:
- SUPABASE_URL = https://clxkaxoobtlmofiugwvf.supabase.co
- SUPABASE_SERVICE_ROLE_KEY = service-role secret from the Supabase project
- PAYSTACK_SECRET_KEY = secret key from the approved MercySoul Paystack account

Never commit these values. Enter them directly into provider dashboards. Trigger a new deployment after adding or changing secrets.

## Paystack dashboard webhook
After the Cloudflare Pages preview is deployed, configure the webhook URL in Paystack dashboard as:
https://YOUR-PAGES-DOMAIN/api/paystack-webhook

Use the same Paystack secret key in the encrypted Cloudflare runtime secret. The webhook validates x-paystack-signature with HMAC-SHA512. Do not disable signature verification.

## Payment behavior
- Browser sends only service ID, customer name and email.
- Server calculates a 50% indicative deposit from its own catalogue. Browser-supplied prices are ignored.
- Server creates a pending order, initializes hosted checkout and returns the checkout URL.
- On return, server verifies the transaction and checks success, NGN currency and exact amount before marking the order paid.
- The signed webhook also handles successful transactions if a customer does not return to the website.
- A successful redirect alone never marks an order as paid.
- Only pay after written scope and amount agreement. The fixed catalogue is an initial deposit schedule; update it for a different agreed quote.

## Manual test checklist
- [ ] Static homepage loads on mobile and desktop.
- [ ] Mobile navigation works.
- [ ] Package buttons select the correct enquiry service.
- [ ] Enquiry validation rejects missing or malformed fields.
- [ ] Enquiry inserts into mercysoul_leads.
- [ ] Checkout returns a clear 503 until secrets and migration are configured.
- [ ] Test-mode checkout creates a pending order and redirects to Paystack.
- [ ] Successful test transaction is verified and marks one matching order paid.
- [ ] Signed webhook is accepted only with a valid Paystack signature.
- [ ] Failed, mismatched-amount or non-NGN transactions never mark an order paid.
- [ ] No secret appears in browser code, GitHub or logs.

Prices are suggested starting prices, not a guarantee of scope or delivery. Confirm deliverables, schedule, revisions, hosting, third-party subscriptions, balance payment and refund terms in writing before collecting a deposit. Transaction fees and paid services are not free.