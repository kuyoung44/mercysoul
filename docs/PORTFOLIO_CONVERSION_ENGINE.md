# MercySoul Portfolio Conversion Engine

**Branch:** `feat/portfolio-conversion-engine-2026-12-17`
**Target:** `/portfolio.html`
**Status:** Preview implementation; production release requires review.

## Visitor-to-enquiry journey

1. Visitors can see the five service categories and choose a specific need.
2. A three-step explanation sets expectations: share the goal, review scope, approve before build.
3. The enquiry form asks for name, business/project, service, budget range, desired start, preferred reply channel and a short brief.
4. A required confirmation makes clear that the visitor is opening a prepared message, not silently submitting data.
5. The visitor chooses WhatsApp or email. They review and send the message in that app.
6. A fallback link is displayed in case the preferred app does not open.
7. UTM source or a simple referral tag is carried into the prepared message for manual lead attribution.

## Privacy and operational boundaries

- The page does not silently transmit or store form data.
- No visitor database, CRM, analytics tracker, cookie, or server-side lead record is created by this change.
- No automatic email or WhatsApp message is sent.
- No payment is collected by the portfolio form.
- The quote, scope, timeline and payment milestones must be agreed in writing before paid work begins.
- The budget choices are qualification ranges, not published price promises.
- The contact destination is the existing MercySoul WhatsApp contact and `44ms16@duck.com`.

## Revenue activation sequence

1. Respond to qualified project enquiries and issue a written scope/quote.
2. Select a payment provider available to the business, verify ownership and fees, and configure server-side checkout plus signed webhooks.
3. Only after explicit approval, connect the checkout to the selected offers and test payment reconciliation.
4. Add a secure lead CRM with access controls, retention rules and consent-aware storage if needed.
5. Apply for advertising or affiliate programmes separately; publish only approved placements with clear disclosures.
6. Do not make Soul Coins redeemable until funded rewards, authenticated accounts, a server-side ledger, fraud controls and published terms exist.

## Not enabled by this preview

No live payment checkout, automated follow-up, CRM storage, advertising network, affiliate tracking, sponsorship contract, revenue dashboard or cash-redeemable reward is enabled. Do not claim revenue or paid conversion until verified transactions exist.
