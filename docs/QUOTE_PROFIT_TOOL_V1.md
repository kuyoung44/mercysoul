# MercySoul Quote & Profit Tool v1

A standalone mobile-friendly utility for estimating project costs, target gross margin, discounts, tax estimate and a client quotation.

## Included
- NGN, USD, GHS, KES and GBP.
- Direct costs + labour hours × hourly value.
- Target gross margin (0–80%), discount (0–50%), tax estimate (0–25%) and deposit (0–100%).
- Project cost, quote total, gross profit, actual margin, deposit and balance.
- Quotation preview, HTML export and browser print / Save as PDF.
- HTML-escaped user content; all calculations run locally.

## Formula
Labour = hours × hourly value. Project cost = direct costs + labour. Required net subtotal = project cost ÷ (1 − target margin). List price = required net subtotal ÷ (1 − discount rate). Tax estimate = discounted subtotal × entered tax rate. Quote total = discounted subtotal + tax. Gross profit = discounted subtotal − project cost (before overhead and income tax).

## Limitations
Tax is user-entered and not tax advice. Quote is a draft, not a contract, tax invoice, receipt or payment request. Verify costs, taxes, scope, dates and terms before issuing. No payment collection, email, CRM or cloud storage is active.

## Test
Run `node --test src/quote-profit/quote-profit.test.js`.