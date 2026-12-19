import crypto from 'node:crypto';
import express from 'express';

const PAYSTACK_API = 'https://api.paystack.co';
const ORDERS_TABLE = 'mercysoul_orders';
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 12;
const initAttempts = new Map();

function clean(value, max = 160) {
  return String(value ?? '').trim().slice(0, max);
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function safeReference(value) {
  const reference = clean(value, 100);
  return /^[A-Za-z0-9=.-]{8,100}$/.test(reference) ? reference : '';
}

function dbConfig() {
  const secretKey = String(process.env.SUPABASE_SECRET_KEY || '').trim();
  const legacyServiceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return {
    url: String(process.env.SUPABASE_URL || '').replace(/\/$/, ''),
    key: secretKey || legacyServiceRoleKey,
    keyType: secretKey ? 'secret' : 'legacy-service-role',
  };
}

function paystackSecret() {
  return String(process.env.PAYSTACK_SECRET_KEY || '').trim();
}

function webhookSecret() {
  return String(process.env.PAYSTACK_WEBHOOK_SECRET || '').trim();
}

function environmentMode() {
  const key = paystackSecret();
  if (key.startsWith('sk_test_')) return 'test';
  if (key.startsWith('sk_live_')) return 'live';
  return 'unconfigured';
}

export function paystackStatus() {
  const db = dbConfig();
  const secret = paystackSecret();
  const mode = environmentMode();
  const previewSafe = process.env.VERCEL_ENV === 'production' ? mode === 'live' : mode === 'test';
  const webhookReady = Boolean(webhookSecret() || secret);
  return {
    provider: 'Paystack',
    environment: mode,
    checkoutEnabled: Boolean(db.url && db.key && secret && previewSafe && webhookReady),
    databaseConfigured: Boolean(db.url && db.key),
    secretConfigured: Boolean(secret),
    webhookVerificationConfigured: webhookReady,
    previewRequiresTestKey: process.env.VERCEL_ENV !== 'production',
    livePaymentsEnabled: process.env.VERCEL_ENV === 'production' && mode === 'live',
  };
}

function safeHexEqual(expected, supplied) {
  if (!/^[a-f0-9]{128}$/i.test(String(supplied || ''))) return false;
  const left = Buffer.from(expected, 'hex');
  const right = Buffer.from(supplied, 'hex');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function verifyPaystackWebhookSignature({
  rawBody,
  signatureHeader,
  legacySignature,
  secretKey,
  signingSecret,
  now = Math.floor(Date.now() / 1000),
} = {}) {
  if (!Buffer.isBuffer(rawBody)) return false;

  if (signingSecret && typeof signatureHeader === 'string') {
    let timestamp = null;
    const signatures = [];
    for (const part of signatureHeader.split(',')) {
      const separator = part.indexOf('=');
      if (separator < 0) continue;
      const key = part.slice(0, separator).trim();
      const value = part.slice(separator + 1).trim();
      if (key === 't' && /^\d+$/.test(value)) timestamp = Number(value);
      if (key === 'v1') {
        const colon = value.indexOf(':');
        if (colon >= 0) signatures.push(value.slice(colon + 1));
      }
    }
    if (timestamp !== null && Math.abs(now - timestamp) <= 300 && signatures.length) {
      const digest = crypto.createHmac('sha512', signingSecret)
        .update(String(timestamp) + '.' )
        .update(rawBody)
        .digest('hex');
      if (signatures.some((signature) => safeHexEqual(digest, signature))) return true;
    }
  }

  if (secretKey && typeof legacySignature === 'string') {
    const digest = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
    if (safeHexEqual(digest, legacySignature)) return true;
  }

  return false;
}

export function supabaseHeaders(prefer = 'return=minimal') {
  const { key, keyType } = dbConfig();
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: prefer,
  };
  // New sb_secret keys are authenticated by the API gateway and must not be
  // copied into Authorization as a Bearer JWT. Legacy service_role keys are JWTs.
  if (keyType === 'legacy-service-role') headers.Authorization = 'Bearer ' + key;
  return headers;
}

async function supabaseRequest(path, options = {}) {
  const { url, key } = dbConfig();
  if (!url || !key) throw new Error('Payment database is not configured');
  const response = await fetch(url + '/rest/v1/' + path, {
    ...options,
    headers: { ...supabaseHeaders(options.prefer || 'return=minimal'), ...(options.headers || {}) },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error('Payment database request failed (' + response.status + '): ' + detail.slice(0, 160));
  }
  if (response.status === 204) return [];
  const text = await response.text();
  return text ? JSON.parse(text) : [];
}

async function findOrder(reference) {
  const query = new URLSearchParams({
    reference: 'eq.' + reference,
    select: 'id,reference,service_id,service_name,customer_name,customer_email,amount_ngn,amount_kobo,currency,status',
    limit: '1',
  });
  const rows = await supabaseRequest(ORDERS_TABLE + '?' + query.toString(), { method: 'GET', prefer: 'return=representation' });
  return rows[0] || null;
}

export function isMatchingPaystackTransaction(order, transaction) {
  return Boolean(
    order &&
    transaction &&
    transaction.status === 'success' &&
    transaction.reference === order.reference &&
    Number(transaction.amount) === Number(order.amount_kobo) &&
    transaction.currency === 'NGN'
  );
}

async function markOrderPaid(order, transaction) {
  if (!isMatchingPaystackTransaction(order, transaction)) {
    return { ok: false, reason: 'payment_details_mismatch' };
  }
  if (order.status === 'paid') return { ok: true, alreadyPaid: true };
  if (order.status !== 'pending') return { ok: false, reason: 'order_not_payable' };

  const query = new URLSearchParams({
    reference: 'eq.' + order.reference,
    status: 'eq.pending',
  });
  const rows = await supabaseRequest(ORDERS_TABLE + '?' + query.toString(), {
    method: 'PATCH',
    prefer: 'return=representation',
    body: JSON.stringify({
      status: 'paid',
      paystack_transaction_id: String(transaction.id),
      paid_at: transaction.paid_at || new Date().toISOString(),
    }),
  });
  if (rows.length) return { ok: true, alreadyPaid: false };

  const refreshed = await findOrder(order.reference);
  return refreshed?.status === 'paid'
    ? { ok: true, alreadyPaid: true }
    : { ok: false, reason: 'payment_state_conflict' };
}

async function verifyWithPaystack(reference) {
  const secret = paystackSecret();
  const response = await fetch(PAYSTACK_API + '/transaction/verify/' + encodeURIComponent(reference), {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + secret },
    signal: AbortSignal.timeout(12_000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.status || !payload?.data) {
    throw new Error('Paystack verification could not be completed');
  }
  return payload.data;
}

function allowedCallbackHost(host) {
  const value = String(host || '').toLowerCase().split(':')[0];
  return value === 'mercysoul.vercel.app' ||
    value.endsWith('-mercy-soul.vercel.app') ||
    value === 'localhost' ||
    value === '127.0.0.1';
}

function callbackUrl(req) {
  const host = clean(req.get('host'), 255);
  if (!allowedCallbackHost(host)) throw new Error('A trusted Paystack callback host is required');
  const protocol = host === 'localhost' || host === '127.0.0.1' ? 'http' : 'https';
  return protocol + '://' + host + '/api/payments/paystack/callback';
}

function checkModeForDeployment() {
  const mode = environmentMode();
  if (process.env.VERCEL_ENV === 'production' && mode !== 'live') return false;
  if (process.env.VERCEL_ENV !== 'production' && mode !== 'test') return false;
  return true;
}

function rateLimit(req, res, next) {
  const now = Date.now();
  // Limit each quote reference independently so one shared proxy IP cannot
  // throttle every customer on a serverless deployment.
  const key = safeReference(req.body?.reference) || 'invalid-quote-reference';
  if (initAttempts.size > 5000) {
    for (const [entryKey, entryValue] of initAttempts) {
      if (now - entryValue.startedAt >= RATE_WINDOW_MS) initAttempts.delete(entryKey);
    }
  }
  const entry = initAttempts.get(key);
  if (!entry || now - entry.startedAt >= RATE_WINDOW_MS) {
    initAttempts.set(key, { startedAt: now, count: 1 });
    return next();
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT) return res.status(429).json({ ok: false, error: 'Too many checkout attempts for this quote. Please wait a minute.' });
  return next();
}

function requireAdmin(req, res, next) {
  const expected = String(process.env.ADMIN_API_TOKEN || '');
  const supplied = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!expected || !supplied || supplied.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  return next();
}

export function createPaystackCommerceRouter() {
  const router = express.Router();

  router.get('/status', (_req, res) => res.json({ ok: true, payments: paystackStatus() }));

  // Only the founder can issue a quote. The customer never supplies the payable amount.
  router.post('/quotes', requireAdmin, async (req, res) => {
    try {
      const serviceId = clean(req.body?.serviceId, 40);
      const serviceName = clean(req.body?.serviceName, 120);
      const customerName = clean(req.body?.customerName, 100);
      const customerEmail = clean(req.body?.customerEmail, 180).toLowerCase();
      const amountNgn = Number(req.body?.amountNgn);
      if (!/^[a-z0-9_-]{2,40}$/i.test(serviceId) || serviceName.length < 2 ||
          customerName.length < 2 || !validEmail(customerEmail) ||
          !Number.isSafeInteger(amountNgn) || amountNgn < 100 || amountNgn > 20_000_000) {
        return res.status(400).json({ ok: false, error: 'Provide a valid service, customer name/email, and agreed whole-naira quote (minimum ₦100).' });
      }
      const reference = 'MSQ-' + Date.now() + '-' + crypto.randomBytes(24).toString('hex').toUpperCase();
      const rows = await supabaseRequest(ORDERS_TABLE, {
        method: 'POST',
        prefer: 'return=representation',
        body: JSON.stringify({
          reference,
          service_id: serviceId,
          service_name: serviceName,
          customer_name: customerName,
          customer_email: customerEmail,
          amount_ngn: amountNgn,
          amount_kobo: amountNgn * 100,
          currency: 'NGN',
          status: 'pending',
          metadata: { source: 'mercysoul-portfolio', payment_provider: 'paystack', quote_issued_by: 'founder' },
        }),
      });
      const order = rows[0];
      if (!order?.reference) throw new Error('Quote was not saved');
      return res.status(201).json({
        ok: true,
        quote: {
          reference: order.reference,
          service: order.service_name,
          amountNgn: order.amount_ngn,
          currency: 'NGN',
          status: order.status,
          paymentUrl: '/pay.html?reference=' + encodeURIComponent(order.reference),
        },
      });
    } catch (error) {
      console.error('[Paystack] Quote creation failed:', error.message);
      return res.status(503).json({ ok: false, error: 'Unable to issue quote. Confirm payment database configuration.' });
    }
  });

  router.post('/paystack/initialize', rateLimit, async (req, res) => {
    try {
      const reference = safeReference(req.body?.reference);
      if (!reference) return res.status(400).json({ ok: false, error: 'A valid quote reference is required.' });
      if (!checkModeForDeployment()) return res.status(503).json({ ok: false, error: 'Paystack keys are not configured for this deployment environment.' });
      const status = paystackStatus();
      if (!status.checkoutEnabled) return res.status(503).json({ ok: false, error: 'Secure checkout is not configured yet.' });
      const order = await findOrder(reference);
      if (!order) return res.status(404).json({ ok: false, error: 'Quote not found. Check the reference and contact MercySoul if needed.' });
      if (order.status !== 'pending') return res.status(409).json({ ok: false, error: 'This quote is not awaiting payment.' });

      const payload = {
        email: order.customer_email,
        amount: String(order.amount_kobo),
        currency: 'NGN',
        reference: order.reference,
        callback_url: callbackUrl(req),
        metadata: {
          order_id: order.id,
          service_id: order.service_id,
          service_name: order.service_name,
          source: 'mercysoul-portfolio',
        },
      };
      const response = await fetch(PAYSTACK_API + '/transaction/initialize', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + paystackSecret(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12_000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.status || !result?.data?.authorization_url) {
        console.error('[Paystack] Initialization rejected:', response.status);
        return res.status(502).json({ ok: false, error: 'Paystack could not initialize this checkout. Please contact MercySoul.' });
      }
      await supabaseRequest(ORDERS_TABLE + '?reference=eq.' + encodeURIComponent(reference) + '&status=eq.pending', {
        method: 'PATCH',
        body: JSON.stringify({ paystack_access_code: result.data.access_code || null }),
      });
      return res.status(200).json({ ok: true, authorizationUrl: result.data.authorization_url, reference });
    } catch (error) {
      console.error('[Paystack] Initialization failed:', error.message);
      return res.status(503).json({ ok: false, error: 'Checkout could not be started. Please try again later.' });
    }
  });

  router.get('/paystack/callback', async (req, res) => {
    try {
      const reference = safeReference(req.query?.reference);
      if (!reference) return res.status(400).type('html').send('<h1>Payment reference missing</h1><p>Please contact MercySoul before trying again.</p>');
      if (!checkModeForDeployment()) return res.status(503).type('html').send('<h1>Payment verification unavailable</h1><p>Please contact MercySoul. No payment is marked complete by this page alone.</p>');
      const order = await findOrder(reference);
      if (!order) return res.status(404).type('html').send('<h1>Quote not found</h1><p>Please contact MercySoul with your payment reference.</p>');
      const transaction = await verifyWithPaystack(reference);
      const result = await markOrderPaid(order, transaction);
      if (!result.ok) return res.status(409).type('html').send('<h1>Payment not confirmed</h1><p>Do not make another payment yet. Contact MercySoul so the transaction can be checked.</p>');
      return res.status(200).type('html').send('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MercySoul payment status</title><body style="font:16px system-ui;max-width:620px;margin:12vh auto;padding:24px;background:#080807;color:#f5f1e7"><h1 style="color:#e7c45b">Payment verified</h1><p>Your MercySoul payment has been confirmed by Paystack.</p><p>Reference: ' + reference + '</p><p>You may return to the MercySoul website. Keep this reference for your records.</p><a style="color:#e7c45b" href="/portfolio.html">Return to MercySoul</a></body></html>');
    } catch (error) {
      console.error('[Paystack] Callback verification failed:', error.message);
      return res.status(503).type('html').send('<h1>Verification delayed</h1><p>Your payment may still be processing. Do not pay again yet. Contact MercySoul with your reference.</p>');
    }
  });

  router.post('/paystack/webhook', async (req, res) => {
    const valid = verifyPaystackWebhookSignature({
      rawBody: req.rawBody,
      signatureHeader: req.get('paystack-signature'),
      legacySignature: req.get('x-paystack-signature'),
      secretKey: paystackSecret(),
      signingSecret: webhookSecret(),
    });
    if (!valid) return res.status(401).json({ ok: false, error: 'Invalid Paystack webhook signature.' });
    if (req.body?.event !== 'charge.success' || !req.body?.data?.reference) return res.sendStatus(200);
    try {
      const reference = safeReference(req.body.data.reference);
      if (!reference) return res.sendStatus(200);
      const order = await findOrder(reference);
      if (!order) return res.sendStatus(200);
      const transaction = await verifyWithPaystack(reference);
      const result = await markOrderPaid(order, transaction);
      if (!result.ok && result.reason !== 'order_not_payable') return res.status(503).json({ ok: false, error: 'Payment event could not be reconciled.' });
      return res.sendStatus(200);
    } catch (error) {
      console.error('[Paystack] Webhook reconciliation failed:', error.message);
      return res.status(503).json({ ok: false, error: 'Payment event could not be reconciled.' });
    }
  });

  router.get('/orders/:reference', async (req, res) => {
    try {
      const reference = safeReference(req.params.reference);
      if (!reference) return res.status(400).json({ ok: false, error: 'Invalid quote reference.' });
      const order = await findOrder(reference);
      if (!order) return res.status(404).json({ ok: false, error: 'Quote not found.' });
      return res.json({
        ok: true,
        order: {
          reference: order.reference,
          service: order.service_name,
          amountNgn: order.amount_ngn,
          currency: order.currency,
          status: order.status,
        },
      });
    } catch {
      return res.status(503).json({ ok: false, error: 'Unable to check payment status.' });
    }
  });

  return router;
}
