import crypto from 'node:crypto';
import { verifyKycAssertion } from './kyc-payment-gate.js';

const LEADS_TABLE = 'mercysoul_leads';
const ORDERS_TABLE = 'mercysoul_orders';
const MAX_AMOUNT_NGN = 50_000_000;

function clean(value, max = 256) { return String(value ?? '').trim().slice(0, max); }
function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function config(env) {
  const base = clean(env.SUPABASE_URL, 500).replace(/\/$/, '');
  const key = clean(env.SUPABASE_SERVICE_ROLE_KEY, 2000);
  return { base, key, configured: Boolean(base && key) };
}
function dbHeaders(key, prefer = 'return=representation') {
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: prefer };
}
async function rest(env, fetchImpl, table, query = '', options = {}) {
  const db = config(env);
  if (!db.configured) throw Object.assign(new Error('Revenue database is not configured'), { status: 503, code: 'REVENUE_DB_NOT_CONFIGURED' });
  const response = await fetchImpl(`${db.base}/rest/v1/${table}${query ? `?${query}` : ''}`, {
    method: options.method || 'GET',
    headers: dbHeaders(db.key, options.prefer),
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw Object.assign(new Error(`Revenue database request failed (${response.status}): ${detail.slice(0, 180)}`), { status: 503, code: 'REVENUE_DB_ERROR' });
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const REVENUE_ENGINE = Object.freeze({
  name: 'MercySoul Revenue Engine',
  version: '1.0.0',
  leadEndpoint: '/api/revenue/leads',
  quoteEndpoint: '/api/revenue/quotes',
  checkoutEndpoint: '/api/revenue/checkout',
  paymentReturnEndpoint: '/api/revenue/paystack/return',
  webhookEndpoint: '/api/revenue/paystack/webhook',
  paymentStates: ['pending', 'paid', 'failed', 'refunded'],
  policy: 'server-verified-payments-only'
});

export function revenueEngineStatus(env = process.env) {
  const db = config(env);
  return {
    ...REVENUE_ENGINE,
    databaseConfigured: db.configured,
    paystackConfigured: Boolean(clean(env.PAYSTACK_SECRET_KEY, 300)),
    kycConfigured: Boolean(clean(env.KYC_SIGNING_SECRET, 300)),
    paymentIdentityMode: clean(env.PAYMENT_IDENTITY_MODE, 40) || 'kyc',
    checkoutPrerequisitesConfigured: db.configured && Boolean(clean(env.PAYSTACK_SECRET_KEY, 300)) && (clean(env.PAYMENT_IDENTITY_MODE, 40) === 'quote_email' || Boolean(clean(env.KYC_SIGNING_SECRET, 300))),
    publicLeadIntakeReady: db.configured
  };
}

export async function submitRevenueLead(input = {}, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  if (clean(input.website, 200)) return { ok: true, accepted: true, message: 'Thank you. Your enquiry has been received.' };
  const lead = {
    name: clean(input.name, 100),
    email: clean(input.email, 180).toLowerCase(),
    company: clean(input.company, 120) || null,
    service_interest: clean(input.serviceInterest, 80),
    budget: clean(input.budget, 80) || null,
    message: clean(input.message, 3000),
    status: 'new'
  };
  if (lead.name.length < 2) throw Object.assign(new Error('Please provide a name with at least 2 characters.'), { status: 400 });
  if (!validEmail(lead.email)) throw Object.assign(new Error('Please provide a valid email address.'), { status: 400 });
  if (lead.service_interest.length < 2) throw Object.assign(new Error('Please select a service.'), { status: 400 });
  if (lead.message.length < 10) throw Object.assign(new Error('Please describe the project in at least 10 characters.'), { status: 400 });
  const rows = await rest(env, fetchImpl, LEADS_TABLE, 'select=id', { method: 'POST', body: lead });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.id) throw Object.assign(new Error('The enquiry could not be confirmed as saved.'), { status: 503, code: 'LEAD_PERSISTENCE_UNCONFIRMED' });
  return { ok: true, accepted: true, leadId: row.id, message: 'Thank you. Your enquiry has been received. MercySoul Dominion will review it and respond by email.' };
}

export async function createApprovedQuoteOrder(input = {}, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const serviceId = clean(input.serviceId, 40);
  const serviceName = clean(input.serviceName, 120);
  const customerName = clean(input.customerName, 100);
  const customerEmail = clean(input.customerEmail, 180).toLowerCase();
  const amountNgn = Number(input.amountNgn);
  const approvedBy = clean(input.approvedBy, 120);
  if (!serviceId || !serviceName || customerName.length < 2 || !validEmail(customerEmail)) {
    throw Object.assign(new Error('A service, customer name, and valid customer email are required.'), { status: 400 });
  }
  if (!Number.isSafeInteger(amountNgn) || amountNgn < 100 || amountNgn > MAX_AMOUNT_NGN) {
    throw Object.assign(new Error('Quote amount must be a whole NGN amount between ₦100 and ₦50,000,000.'), { status: 400 });
  }
  if (!approvedBy) throw Object.assign(new Error('Quote approver is required.'), { status: 400 });
  const reference = `MSQ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const order = {
    reference, service_id: serviceId, service_name: serviceName, customer_name: customerName,
    customer_email: customerEmail, amount_ngn: amountNgn, amount_kobo: amountNgn * 100,
    currency: 'NGN', status: 'pending', metadata: {
      quote_status: 'approved', service_id: serviceId, approved_by: approvedBy, approved_at: new Date().toISOString(),
      quote_notes: clean(input.notes, 1000), payment_provider: 'paystack'
    }
  };
  const rows = await rest(env, fetchImpl, ORDERS_TABLE, 'select=id,reference,status,amount_ngn,currency', { method: 'POST', body: order });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.id || row.reference !== reference) throw Object.assign(new Error('The quote order could not be confirmed as saved.'), { status: 503, code: 'QUOTE_PERSISTENCE_UNCONFIRMED' });
  return { ok: true, order: { id: row.id, reference: row.reference, status: row.status, amountNgn: row.amount_ngn, currency: row.currency } };
}

export function verifyPaystackWebhookSignature(rawBody, signature, secret = process.env.PAYSTACK_SECRET_KEY) {
  const key = clean(secret, 300);
  const supplied = clean(signature, 256).toLowerCase();
  if (!key || !supplied || !/^[a-f0-9]{128}$/.test(supplied)) return false;
  const expected = crypto.createHmac('sha512', key).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(supplied, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function initializePaystackCheckout(input = {}, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const identityMode = clean(env.PAYMENT_IDENTITY_MODE, 40) || 'kyc';
  const kyc = identityMode === 'quote_email'
    ? { verified: true, subject: null, mode: 'quote_email' }
    : verifyKycAssertion(input.kycAssertion || {});
  if (!kyc.verified) throw Object.assign(new Error(kyc.reason), { status: 403, code: kyc.code });
  const secret = clean(env.PAYSTACK_SECRET_KEY, 300);
  if (!secret) throw Object.assign(new Error('Paystack is not configured.'), { status: 503, code: 'PAYSTACK_NOT_CONFIGURED' });
  const reference = clean(input.reference, 100);
  if (!reference) throw Object.assign(new Error('Quote reference is required.'), { status: 400 });
  const rows = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&select=id,reference,customer_name,customer_email,amount_ngn,amount_kobo,currency,status,metadata`);
  const order = Array.isArray(rows) ? rows[0] : null;
  if (!order) throw Object.assign(new Error('Quote not found.'), { status: 404 });
  if (identityMode !== 'quote_email' && String(kyc.subject || '').toLowerCase() !== String(order.customer_email || '').toLowerCase()) throw Object.assign(new Error('KYC assertion does not match the quoted customer.'), { status: 403, code: 'KYC_SUBJECT_MISMATCH' });
  if (order.status !== 'pending' || order.metadata?.quote_status !== 'approved') throw Object.assign(new Error('This quote is not payable.'), { status: 409 });
  const callback = clean(env.PAYSTACK_CALLBACK_URL, 500) || 'https://mercysoul.vercel.app/payment-return.html';
  const response = await fetchImpl('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: order.customer_email, amount: order.amount_kobo, currency: 'NGN', reference: order.reference, callback_url: callback, metadata: { order_reference: order.reference, service_id: order.metadata?.service_id || null } })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status !== true || !payload.data?.authorization_url || !payload.data?.access_code) {
    throw Object.assign(new Error('Paystack could not initialize this checkout.'), { status: 502, code: 'PAYSTACK_INITIALIZATION_FAILED' });
  }
  await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&status=eq.pending`, {
    method: 'PATCH', prefer: 'return=minimal',
    body: { paystack_access_code: payload.data.access_code, metadata: { ...order.metadata, paystack_initialized_at: new Date().toISOString() } }
  });
  return { ok: true, reference: order.reference, authorizationUrl: payload.data.authorization_url, accessCode: payload.data.access_code };
}

export async function verifyPaystackPayment(referenceInput, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || fetch;
  const secret = clean(env.PAYSTACK_SECRET_KEY, 300);
  const reference = clean(referenceInput, 100);
  if (!secret) throw Object.assign(new Error('Paystack is not configured.'), { status: 503, code: 'PAYSTACK_NOT_CONFIGURED' });
  if (!reference) throw Object.assign(new Error('Payment reference is required.'), { status: 400 });
  const rows = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&select=id,reference,customer_email,amount_kobo,currency,status,paystack_transaction_id,metadata`);
  const order = Array.isArray(rows) ? rows[0] : null;
  if (!order) throw Object.assign(new Error('Order not found.'), { status: 404 });
  if (order.status === 'paid') return { ok: true, status: 'paid', alreadyConfirmed: true, reference };
  if (order.status !== 'pending') return { ok: false, status: order.status, reference };
  const response = await fetchImpl(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status !== true || !payload.data) throw Object.assign(new Error('Paystack transaction verification is unavailable.'), { status: 502, code: 'PAYSTACK_VERIFICATION_FAILED' });
  const transaction = payload.data;
  if (['failed', 'abandoned'].includes(transaction.status)) {
    const failedRows = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&status=eq.pending`, {
      method: 'PATCH', prefer: 'return=representation',
      body: { status: 'failed', paystack_transaction_id: String(transaction.id || ''), metadata: { ...order.metadata, payment_failed_at: new Date().toISOString(), payment_provider: 'paystack' } }
    });
    if (!Array.isArray(failedRows) || failedRows[0]?.status !== 'failed') {
      const latest = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&select=status`);
      if (latest?.[0]?.status !== 'failed') return { ok: false, status: latest?.[0]?.status || 'pending', reference, message: 'Provider reports failure; stored order status could not be confirmed.' };
    }
    return { ok: false, status: 'failed', reference };
  }
  const exactMatch = transaction.status === 'success'
    && Number(transaction.amount) === Number(order.amount_kobo)
    && transaction.currency === order.currency
    && String(transaction.customer?.email || '').toLowerCase() === String(order.customer_email).toLowerCase();
  if (!exactMatch) return { ok: false, status: 'pending', reference, message: 'Payment is not confirmed. Amount, currency, customer, and provider status must all match.' };
  const paidRows = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&status=eq.pending`, {
    method: 'PATCH', prefer: 'return=representation',
    body: { status: 'paid', paid_at: new Date().toISOString(), paystack_transaction_id: String(transaction.id), metadata: { ...order.metadata, payment_verified_at: new Date().toISOString(), payment_provider: 'paystack' } }
  });
  if (!Array.isArray(paidRows) || paidRows[0]?.status !== 'paid') {
    const latest = await rest(env, fetchImpl, ORDERS_TABLE, `reference=eq.${encodeURIComponent(reference)}&select=status`);
    if (latest?.[0]?.status !== 'paid') return { ok: false, status: latest?.[0]?.status || 'pending', reference, message: 'Paystack reports success, but the stored order status could not be confirmed. Do not pay again; contact MercySoul Dominion.' };
  }
  return { ok: true, status: 'paid', reference, transactionId: String(transaction.id) };
}
