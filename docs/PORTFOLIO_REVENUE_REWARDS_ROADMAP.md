# MercySoul Portfolio Revenue & Visitor Rewards

**Status:** Preview implementation; not deployed  
**Branch:** `feat/portfolio-revenue-rewards-2026-12-17`  
**Public page target:** `/portfolio.html`

## What is implemented in the preview

- A clearly labelled Soul Coins participation counter.
- One point per calendar day per browser, stored locally.
- Plain-language disclosure that points have no cash value, cannot be transferred, and cannot currently be redeemed.
- Revenue pathways for client projects, sponsorship enquiries, and future approved affiliate recommendations.
- A clear statement that ads are not simulated and no visitor is charged.

## Important limitations

The current Soul Coins counter is a browser-local demonstration. It is not a secure account balance, a server-side visitor count, a blockchain token, or a payable reward. Visitors can clear browser storage or use another device. Do not describe it as cash or promise redemption.

The portfolio currently has a WhatsApp project enquiry path. No advertising network approval, affiliate programme approval, sponsor contract, or payment provider account was verified as part of this change. Therefore no ad impressions, affiliate commissions, or automatic payouts are claimed.

## Production earning sequence

1. **Client revenue first:** keep the scoped project enquiry path, qualify leads, issue written quotes, and collect payment only through a verified merchant checkout.
2. **Sponsorship:** accept only written, clearly labelled sponsorship placements with agreed deliverables and payment terms.
3. **Affiliate revenue:** add only provider-approved referral URLs, with a visible disclosure beside each recommendation.
4. **Advertising:** apply to a suitable ad network and add its official code only after approval. Keep ad density modest and never obstruct navigation or core content.
5. **Real rewards:** only after revenue is received and a reward budget is approved, build authenticated accounts, server-side ledgers, abuse controls, eligibility rules, and an auditable redemption workflow.

## Required production safeguards

- Never accept a visitor's claimed coin balance from the browser as authoritative.
- Keep service-role keys, payment secrets, and signing secrets on the server only.
- Use server-verified payment webhooks and idempotency keys before recording revenue.
- Apply rate limits, bot/fraud checks, duplicate-event controls, and audit logging.
- Enable Row Level Security on exposed Supabase tables; do not create anonymous access to balances or ledger writes.
- Do not promise guaranteed earnings per visit. Ad and affiliate income depend on approval, eligible traffic, geography, advertiser demand, and policy compliance.
- No production database, payment, account, ad-network, or deployment changes were made in this preview.

## Release gate

Preview and test the page on mobile and desktop, review the visitor-reward disclosures, configure required backend secrets and approved partner accounts, then obtain explicit approval before merging or deploying.
