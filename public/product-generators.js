export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const safe = (value, fallback) => String(value || "").trim() || fallback;

export function buildProductHtml(input = {}) {
  const type = ["website", "proposal", "invoice", "campaign"].includes(input.type) ? input.type : "website";
  const business = safe(input.business, "[Business name]");
  const offer = safe(input.offer, "[Describe the product or service]");
  const tagline = safe(input.tagline, "[Short value statement]");
  const contact = safe(input.contact, "[Verified email or phone]");
  const customer = safe(input.customer, "[Customer name]");
  const amount = safe(input.amount, "[Agreed amount]");
  const date = safe(input.date, new Date().toISOString().slice(0, 10));
  const title = ({website:"Business website",proposal:"Service proposal",invoice:"Invoice",campaign:"Social campaign"})[type];
  let body = "";
  if (type === "website") body = `<header><b>${escapeHtml(business)}</b><span>${escapeHtml(tagline)}</span></header><main><p class="eyebrow">WELCOME</p><h1>${escapeHtml(tagline)}</h1><p class="lead">${escapeHtml(offer)}</p><a class="button" href="mailto:${encodeURIComponent(contact)}">Contact us</a><section><h2>What we offer</h2><p>${escapeHtml(offer)}</p></section></main><footer>${escapeHtml(business)} · ${escapeHtml(contact)}</footer>`;
  if (type === "proposal") body = `<main><p class="eyebrow">SERVICE PROPOSAL</p><h1>${escapeHtml(business)}</h1><p class="lead">${escapeHtml(tagline)}</p><section><h2>Prepared for</h2><p>${escapeHtml(customer)}</p><h2>Proposed work</h2><p>${escapeHtml(offer)}</p><h2>Proposed investment</h2><p class="amount">${escapeHtml(amount)}</p><p>Scope, timeline, revisions and payment terms must be agreed in writing before work begins.</p></section><footer>Prepared ${escapeHtml(date)} · Contact: ${escapeHtml(contact)}</footer></main>`;
  if (type === "invoice") body = `<main><div class="invoice-head"><div><p class="eyebrow">INVOICE DRAFT</p><h1>${escapeHtml(business)}</h1></div><strong>NOT A PAYMENT RECEIPT</strong></div><section><p><b>Bill to:</b> ${escapeHtml(customer)}</p><p><b>Date:</b> ${escapeHtml(date)}</p><p><b>Invoice reference:</b> [Add unique invoice number]</p><hr><h2>Description</h2><p>${escapeHtml(offer)}</p><div class="amount">Amount due: ${escapeHtml(amount)}</div><p>Payment instructions: [Add verified payment details after confirming them.]</p></section><footer>Questions: ${escapeHtml(contact)}</footer></main>`;
  if (type === "campaign") body = `<main><p class="eyebrow">CAMPAIGN CONTENT PACK</p><h1>${escapeHtml(business)}</h1><p class="lead">${escapeHtml(tagline)}</p><section><h2>Post 1 · Introduce</h2><p>${escapeHtml(business)} is here to help. ${escapeHtml(offer)} Send us a message to learn more: ${escapeHtml(contact)}</p><h2>Post 2 · Explain the value</h2><p>Looking for ${escapeHtml(offer.toLowerCase())}? We focus on clear communication and practical results. Contact ${escapeHtml(business)}: ${escapeHtml(contact)}</p><h2>Post 3 · Call to action</h2><p>Ready to take the next step? Talk with ${escapeHtml(business)} about ${escapeHtml(offer.toLowerCase())}. ${escapeHtml(contact)}</p><h2>Suggested hashtags</h2><p>#${business.replace(/[^a-z0-9]/gi,"")} #SmallBusiness #MadeWithPurpose</p></section><footer>Draft copy · Review all claims before publishing.</footer></main>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} — ${escapeHtml(business)}</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f1e9;color:#171717;font:16px/1.65 Georgia,serif}main{max-width:850px;margin:36px auto;padding:38px;background:#fff;min-height:80vh}header,footer{max-width:850px;margin:20px auto;padding:18px 28px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}header{border-bottom:2px solid #c49b31}footer{border-top:1px solid #ddd;color:#555}.eyebrow{color:#96721d;letter-spacing:.16em;font:700 .75rem system-ui}.lead{font-size:1.25rem;color:#4a4a4a}h1{font:800 clamp(2.1rem,7vw,3.7rem)/1.08 system-ui;letter-spacing:-.04em}h2{font:700 1.25rem system-ui;margin-top:30px}.button{display:inline-block;background:#171717;color:#f6d46b;padding:12px 18px;text-decoration:none;border-radius:5px}.amount{font:800 1.6rem system-ui;color:#806016}.invoice-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.invoice-head strong{color:#9a3b24;font:800 .75rem system-ui}section{border-top:1px solid #ddd;margin-top:28px;padding-top:12px}hr{border:0;border-top:1px solid #ddd;margin:26px 0}@media(max-width:600px){main{margin:0;padding:25px 20px}header,footer{margin:0;padding:16px 20px}}@media print{body{background:white}main{margin:0;max-width:none}header,footer{max-width:none}}</style></head><body>${body}</body></html>`;
}
