# MercySoul Harvest Plan — Commercial Execution

**Status:** Execution plan; not a claim that every workflow is already live.
**Owner:** MercySoul founder / repository owner
**Operating principle:** RECEIVE → VERIFY → APPROVE → EXECUTE → TEST → RECORD.
**Brand:** MercySoul Dominion — Global Vision. Soul Intelligence. Responsible Innovation. Lasting Legacy.

## Objective

Turn existing MercySoul products into a focused, measurable customer and revenue workflow before expanding the ecosystem. Prioritize customer value, verified delivery, security, and evidence over adding more unfinished infrastructure.

## Moderated international starting prices (USD)

These are proposed moderated starting prices, rounded for clear international presentation. They are not currency conversions guaranteed to match the current FX market, and they are not evidence of completed sales. Confirm the exact scope and final quote with each customer before chargeable work starts.

| Offer | Starting price | Pricing guardrail |
|---|---:|---|
| Vision Brain custom digital artwork | **$5 per image** | Confirm brief, file format, revisions, and commercial usage rights. |
| Build Flash small website project | **$99 per project** | Confirm pages, forms, hosting/domain responsibilities, integrations, revisions, and handover. |
| MercySoul business assistant setup | **$149 per setup** | Confirm use cases, channels, authorized integrations, testing, maintenance, and third-party API costs. |

### Soul Intelligence price moderation standard

**UNDERSTAND → SCOPE → ESTIMATE → EXPLAIN → CUSTOMER APPROVES → DELIVER → VERIFY.**

- Price in proportion to verified requirements and actual delivery effort; do not upsell features the customer does not need.
- Show starting prices clearly; provide a written quote when requirements change the cost.
- Disclose exclusions such as hosting, domains, taxes, paid API usage, extra revisions, and ongoing maintenance.
- Do not promise revenue, business growth, perfect reliability, or features that have not been tested.
- Do not begin chargeable work until the customer approves the written scope and quote.
- Treat these prices as proposed starting points; review after real enquiries, delivery costs, customer feedback, and sustainable margins are measured.

## Payment gate — bank transfer + cryptocurrency, with verified tracking

The intended customer-facing gate supports two payment rails, subject to destination authorization and compliance review:
- **Bank transfer** to a founder-approved receiving account.
- **Cryptocurrency** to a founder-approved wallet, with the exact asset and network stated per invoice.

Do not publish a bank account number or wallet address until the founder explicitly approves the exact destination and it has been verified. The system must not invent or infer payment destinations. A provider integration or manual reconciliation process must verify actual receipt; customer screenshots and browser-submitted status are not sufficient to mark an order paid.

### Required flow
1. Issue a quote and unique order/payment reference.
2. Customer reviews scope, amount, currency, fees, expiry and cancellation/refund terms, then approves.
3. Customer chooses an enabled payment rail and receives exact instructions.
4. Record submitted payment as pending / under review, never paid merely because evidence was uploaded.
5. Verify bank settlement through an authorized bank/provider source, or verify crypto transaction on the correct chain, asset, destination, amount and required confirmations.
6. Mark payment confirmed only after server-side verification and write an immutable audit event.
7. Unlock fulfilment only after payment confirmation and applicable approval.
8. Let the customer follow a protected status page showing payment and delivery progress separately.

### Customer-visible states
QUOTE_AWAITING_APPROVAL → AWAITING_PAYMENT → PAYMENT_PENDING_REVIEW → PAYMENT_CONFIRMED → WORK_QUEUED → IN_PROGRESS → CUSTOMER_REVIEW → DELIVERED

Terminal/exception states include EXPIRED, CANCELLED, PAYMENT_FAILED, DISPUTED, and REFUNDED. Enforce valid transitions; never permit customer-side status editing.

### Security and acceptance requirements
- Server-side verification, signed webhook validation where applicable, replay protection, idempotency, exact amount/currency/destination matching, and audit logs.
- Unpredictable tracking tokens, rate limiting, minimal public status data, and no cross-customer data access.
- Separate payment state from fulfilment state.
- Founder approval required before adding/changing payout bank details, wallet addresses, payment providers, manual paid overrides, or refunds.
- Never expose private keys, provider secrets, service-role keys, or sensitive account data in frontend code or Git.
- Crypto instructions must clearly identify the asset/network and warn that transfers may be irreversible.
- Live activation is blocked until the receiving destinations, applicable legal/compliance requirements, provider settlement route, and end-to-end test are verified.
- This specification does not claim that bank reconciliation, crypto monitoring, Paystack, or automated tracking is currently connected.

## Customer-to-delivery workflow

1. **Discover:** Explain the offer and show a real example or working demo.
2. **Enquire:** Collect only necessary customer and project information.
3. **Qualify:** Confirm requirements, feasibility, timeline, and total price.
4. **Quote:** Record the agreed scope, exclusions, delivery date, and revision policy.
5. **Approve:** Obtain customer approval of the quote before starting chargeable work.
6. **Pay:** Use an authorized payment provider and verify payment server-side. Never trust a screenshot or browser-only status.
7. **Build:** Deliver the agreed work with least-privilege access and protected credentials.
8. **Test:** Check the output against written acceptance criteria on mobile and desktop where relevant.
9. **Deliver:** Share the verified deliverable, usage notes, and support route.
10. **Retain:** Request honest feedback and offer follow-on support only where it provides genuine value.

## First 7-day execution sequence

### Day 1 — Verify products
- Confirm the production commit, deployment state, domain routing, and live output for Vision Brain and Build Flash.
- Run the actual customer workflow, not just a homepage availability check.
- Record failures, missing environment configuration, and known limitations.
- Do not change billing or weaken security to bypass a deployment limit.

### Day 2 — Package offers
- Publish clear scope, starting prices, delivery time, revisions, exclusions, cancellation/refund handling, and support.
- Make the enquiry and order route easy to use on mobile.

### Day 3 — Demonstrate
- Produce one honest, working demonstration for each offer.
- Label prototypes clearly and distinguish demos from production functionality.
- Include a direct contact route.

### Day 4 — Order records and payment safety
- Create an order record with a unique reference, scope, amount, status, timestamps, and delivery state.
- Keep payment secrets server-side.
- Verify provider webhooks/signatures and idempotency before marking an order paid.
- Do not enable live payments until the provider account, settlement path, and required business checks are verified.

### Day 5 — Customer acquisition
- Share focused demos with relevant Nigerian businesses, creators, and entrepreneurs.
- Use direct outreach and genuine communities before spending materially on ads.
- Track enquiries, qualified leads, quotes, conversions, and customer questions.

### Day 6 — Deliver and measure
- Complete real customer work to the agreed scope.
- Record delivery time, direct costs, defects, revisions, and customer feedback.
- Do not publish testimonials without permission.

### Day 7 — Review
- Report enquiries, paid orders, completed work, gross revenue, operating costs, and unresolved issues.
- Improve the offer with evidence of customer needs.
- Do not describe scenarios or targets as actual earnings.

## Weekly scorecard

Track qualified enquiries, quotes sent, verified paid orders, completed deliveries, on-time delivery, refunds/rework, gross revenue, direct delivery costs, repeat customers/referrals, and production incidents.

## Technical and governance gates

- Keep deployments on Vercel; do not migrate to Render.
- Never expose API keys, service-role keys, or payment credentials in frontend code or Git.
- Require authorization for production changes and consequential external actions.
- Preserve human review for production publication, refunds, sensitive data, and other consequential decisions.
- Verify the exact deployed commit and re-fetch the public page before reporting a release as live.
- If a platform quota blocks deployment, record the blocker and retry only after the limit resets; do not change the plan or billing without authorization.

## Current known blocker

As of the latest inspection, the mercy-soul-brain-box production deployment is READY but points to commit 49811eb7f614c5010e169aed53919bc812f1f4bc, not the newer source terminology commit d346dbb2c1891cb852156d1069762e7bea1ae299. A prior deployment attempt was blocked by Vercel's daily deployment limit. The public production page must not be reported as updated until the matching commit is deployed and the live page is verified.

## Definition of harvest readiness

An offer is ready to sell when its scope, starting price, demo, enquiry path, delivery process, security boundaries, and support expectations are explicit. The workflow is ready to scale only after actual customer transactions have been delivered and measured.

**MERCYSOUL DOMINION — Aṣẹ.**