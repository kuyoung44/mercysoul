# MercySoul Word Engine — Business Product Studio v1

## What it generates
The local-first Product Studio produces four standalone HTML deliverables:
1. Business website draft
2. Client service proposal
3. Invoice draft (explicitly not a receipt or payment confirmation)
4. Three-post social media campaign pack

## Workflow
Enter a brand, offer, verified contact details and (where relevant) recipient and agreed amount. Generate the artifact, inspect the preview, export HTML, or use the browser print dialog to save a PDF.

## Safety and truthfulness
- All output is a draft; verify names, claims, prices, contact details and terms.
- No payment collection, invoice delivery, CRM writes, public publishing, or production changes.
- No server-side AI is connected in this version; templates generate the files locally in the browser.
- Recent creation history is stored only in the current browser's local storage.
- Generated invoices are not receipts and must not be used to claim payment.
- Generated proposal terms must be reviewed and agreed before work begins.

## Verification
Run `node --test src/word-engine/product-generators.test.js`.
