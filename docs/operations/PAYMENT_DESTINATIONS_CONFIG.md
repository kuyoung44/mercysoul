# MercySoul Dominion — Receiving Destinations & Payment Gate Configuration

**Configuration status:** PREPARED — NOT LIVE  
**Environment:** Preview specification only  
**Approval boundary:** No public publication, no customer payment acceptance, and no automatic fulfilment until all release gates pass.

## Approved receiving methods (founder supplied; pending independent verification)

| Method | Provider / institution | Currency or asset | Network / rail | Public display |
|---|---|---|---|---|
| USD bank transfer | Raenest USD receiving account (Lead Bank) | USD | US domestic transfer details supplied; ACH/wire eligibility unverified | Disabled pending verification and explicit publication approval |
| Nigeria bank transfer | GTBank Nigeria | NGN | Nigerian bank transfer | Disabled pending verification and explicit publication approval |
| Stablecoin | Raenest receiving wallet | USDC only | Ethereum mainnet only | Disabled pending address/network verification and explicit publication approval |

**Important:** Full account numbers and wallet addresses are intentionally excluded from Git, application source, preview HTML, logs, and this document. Store receiving values only in a restricted secret store after secure entry. Never place them in a browser-exposed environment variable or browser bundle.

## Customer fee policy

- Customers are responsible for bank/provider transfer charges charged to the sender.
- Customers are responsible for blockchain network/gas fees.
- The invoice amount is the amount MercySoul expects to receive, unless the quote explicitly says otherwise.
- A customer must account for fees so the net amount received equals the invoice amount.
- Do not silently add or deduct fees; disclose any fixed/percentage fee and the quote's exchange-rate basis before approval.
- Underpayments, overpayments, wrong assets, wrong networks, and unidentifiable transfers remain under review and require human reconciliation.

## Required payment and tracking lifecycle

Payment state and service fulfilment state are separate.

Payment states:
AWAITING_PAYMENT, SUBMITTED, UNDER_REVIEW, CONFIRMED, FAILED, EXPIRED, DISPUTED, REFUNDED.

Fulfilment states:
NOT_STARTED, QUEUED, IN_PROGRESS, CUSTOMER_REVIEW, DELIVERED, CANCELLED.

Every quote must receive a cryptographically unpredictable public reference/token. Public tracking reveals only the minimum customer-safe fields: reference, quote total/currency, payment state, fulfilment state, timestamps, and next action. Never expose internal notes, receiving account details after the payment window, other customers' data, or verification credentials.

## Verification requirements

### USD and NGN bank transfers
- Do not mark paid from a screenshot, uploaded receipt, customer assertion, or browser state.
- Confirm settlement through an authorized Raenest/bank/provider source or controlled manual reconciliation against the actual receiving account.
- Match reference where available, receiving destination, currency, amount, payer details where available, and settlement status.
- Record verifier, timestamp, source, transaction identifier, and audit evidence.

### USDC
- Accept USDC on Ethereum mainnet only.
- Reject USDT and all other assets; reject transfers on Polygon, Arbitrum, Base, BNB Chain, Tron, or any network other than Ethereum mainnet.
- Verify chain ID 1, token contract from a trusted canonical source, destination wallet, exact amount, transaction success, and required confirmations.
- Match each transaction hash once; enforce idempotency and replay protection.
- Wrong-chain or wrong-asset transfers are not auto-confirmed and may be unrecoverable.

## Secret storage contract

Use Supabase Vault / server-side secrets only. Suggested secret identifiers (values must be entered securely in the Supabase dashboard; do not commit values):

- MERCYSOUL_PAYMENTS_USD_ACCOUNT_NAME
- MERCYSOUL_PAYMENTS_USD_BANK_NAME
- MERCYSOUL_PAYMENTS_USD_ACCOUNT_NUMBER
- MERCYSOUL_PAYMENTS_USD_ROUTING_NUMBER
- MERCYSOUL_PAYMENTS_USD_ACCOUNT_TYPE
- MERCYSOUL_PAYMENTS_USD_BANK_ADDRESS
- MERCYSOUL_PAYMENTS_NGN_BANK_NAME
- MERCYSOUL_PAYMENTS_NGN_ACCOUNT_NAME
- MERCYSOUL_PAYMENTS_NGN_ACCOUNT_NUMBER
- MERCYSOUL_PAYMENTS_USDC_ASSET
- MERCYSOUL_PAYMENTS_USDC_NETWORK
- MERCYSOUL_PAYMENTS_USDC_RECEIVE_ADDRESS

Restrict decrypted-secret access to the trusted server-side payment service. Do not grant public or authenticated customer roles access to vault.decrypted_secrets. Do not expose service-role credentials or Vault access from client code. Maintain separate test and production configuration.

## Feature flags — default OFF

- PAYMENTS_BANK_USD_ENABLED=false
- PAYMENTS_BANK_NGN_ENABLED=false
- PAYMENTS_USDC_ETH_ENABLED=false
- PAYMENTS_LIVE_ACCEPTANCE_ENABLED=false

A preview may display illustrative masked instructions only. It must not display live destinations or claim it can accept/verify payments.

## Release gates

1. Verify receiving account ownership and ability to receive the stated currency/rail with Raenest and GTBank.
2. Confirm whether the USD details accept the intended customer-originating transfer type (ACH vs wire); do not infer that the supplied routing number supports every rail.
3. Verify the USDC Ethereum wallet is controlled by the founder and confirm the canonical USDC token contract and confirmation policy.
4. Enter the actual values into the restricted secret store via a secure authenticated interface; review access to decrypted secrets.
5. Implement server-side payment records, unpredictable tracking tokens, valid state transitions, immutable audit events, rate limits, and customer data isolation.
6. Implement bank settlement verification or a documented manual reconciliation workflow; implement independent Ethereum event/transaction verification.
7. Publish clear sender-fee, underpayment, wrong-network, refund, expiry, and dispute terms.
8. Complete test-mode end-to-end tests, duplicate webhook/replay tests, wrong-asset/network tests, access-control tests, and customer tracking tests.
9. Obtain founder's final approval for exact public destination display and live activation.
10. Verify production deployment and monitor first transactions before enabling service fulfilment.

## Operational truth

This document records the intended configuration only. It does not mean the accounts have been verified, secrets stored, bank APIs connected, crypto monitoring deployed, a customer tracking interface implemented, or live payment acceptance enabled.
