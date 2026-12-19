import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { submitRevenueLead, createApprovedQuoteOrder, verifyPaystackWebhookSignature, verifyPaystackPayment, initializePaystackCheckout, revenueEngineStatus } from './revenue-engine.js';
import { signKycAssertion } from './kyc-payment-gate.js';

function response(status, data) {
  return { ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data), json: async () => data };
}

test('revenue status reports payment readiness without exposing secrets', () => {
  const status = revenueEngineStatus({ SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'secret', PAYSTACK_SECRET_KEY: 'paystack', PAYMENT_IDENTITY_MODE: 'quote_email' });
  assert.equal(status.checkoutPrerequisitesConfigured, true);
  assert.equal(status.paymentIdentityMode, 'quote_email');
  assert.equal(JSON.stringify(status).includes('secret'), false);
});

test('lead intake validates and persists through the private database API', async () => {
  let request;
  const result = await submitRevenueLead({ name: 'Ada Customer', email: 'ADA@example.com', serviceInterest: 'Website', message: 'I need a website for my shop.' }, {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only' },
    fetchImpl: async (url, options) => { request = { url, options }; return response(201, [{ id: 'lead-1' }]); }
  });
  assert.equal(result.leadId, 'lead-1');
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.headers.Authorization, 'Bearer server-only');
  assert.equal(JSON.parse(request.options.body).email, 'ada@example.com');
});

test('lead honeypot accepts bots without storing their content', async () => {
  let called = false;
  const result = await submitRevenueLead({ website: 'spam', name: 'Bot', email: 'bot@example.com' }, { fetchImpl: async () => { called = true; } });
  assert.equal(result.accepted, true);
  assert.equal(called, false);
});

test('invalid lead data is rejected before persistence', async () => {
  await assert.rejects(() => submitRevenueLead({ name: 'A', email: 'bad', serviceInterest: 'Website', message: 'too short' }, { fetchImpl: async () => { throw new Error('must not call'); } }), /name with at least 2 characters/);
});

test('quote creation uses server-side amount and records approved quote metadata', async () => {
  let inserted;
  const result = await createApprovedQuoteOrder({ serviceId: 'website', serviceName: 'Business website', customerName: 'Ada Customer', customerEmail: 'ada@example.com', amountNgn: 25000, approvedBy: 'founder' }, {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only' },
    fetchImpl: async (_url, options) => { inserted = JSON.parse(options.body); return response(201, [{ id: 'order-1', reference: inserted.reference, status: 'pending', amount_ngn: 25000, currency: 'NGN' }]); }
  });
  assert.equal(result.order.amountNgn, 25000);
  assert.equal(inserted.amount_kobo, 2500000);
  assert.equal(inserted.status, 'pending');
  assert.equal(inserted.metadata.quote_status, 'approved');
});

test('quote creation rejects invalid amounts', async () => {
  await assert.rejects(() => createApprovedQuoteOrder({ serviceId: 'x', serviceName: 'X', customerName: 'Ada', customerEmail: 'ada@example.com', amountNgn: 0, approvedBy: 'founder' }), /Quote amount/);
});

test('Paystack webhook signature uses timing-safe SHA-512 HMAC comparison', () => {
  const body = Buffer.from('{"event":"charge.success"}');
  const secret = 'test-secret';
  const signature = crypto.createHmac('sha512', secret).update(body).digest('hex');
  assert.equal(verifyPaystackWebhookSignature(body, signature, secret), true);
  assert.equal(verifyPaystackWebhookSignature(body, signature.slice(1), secret), false);
  assert.equal(verifyPaystackWebhookSignature(body, signature, 'wrong-secret'), false);
});

test('Paystack confirmation requires exact amount, currency, customer and success status', async () => {
  const calls = [];
  const result = await verifyPaystackPayment('MSQ-TEST-1', {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only', PAYSTACK_SECRET_KEY: 'paystack-secret' },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url, options });
      if (options.method === 'PATCH') return response(200, [{ status: 'paid' }]);
      if (url.includes('/rest/v1/mercysoul_orders?')) return response(200, [{ id: 'o-1', reference: 'MSQ-TEST-1', customer_email: 'ada@example.com', amount_kobo: 2500000, currency: 'NGN', status: 'pending', metadata: { quote_status: 'approved' } }]);
      if (url.includes('/transaction/verify/')) return response(200, { status: true, data: { status: 'success', amount: 2500000, currency: 'NGN', customer: { email: 'ada@example.com' }, id: 7788 } });
      throw new Error('Unexpected request');
    }
  });
  assert.equal(result.ok, true);
  assert.equal(result.status, 'paid');
  assert.ok(calls.some(call => call.options.method === 'PATCH' && JSON.parse(call.options.body).status === 'paid'));
});

test('Paystack amount mismatch never marks an order paid', async () => {
  let patched = false;
  const result = await verifyPaystackPayment('MSQ-TEST-2', {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only', PAYSTACK_SECRET_KEY: 'paystack-secret' },
    fetchImpl: async (url, options = {}) => {
      if (url.includes('/rest/v1/mercysoul_orders?')) return response(200, [{ id: 'o-2', reference: 'MSQ-TEST-2', customer_email: 'ada@example.com', amount_kobo: 2500000, currency: 'NGN', status: 'pending', metadata: {} }]);
      if (url.includes('/transaction/verify/')) return response(200, { status: true, data: { status: 'success', amount: 100, currency: 'NGN', customer: { email: 'ada@example.com' }, id: 7789 } });
      if (options.method === 'PATCH') patched = true;
      throw new Error('Unexpected request');
    }
  });
  assert.equal(result.ok, false);
  assert.equal(result.status, 'pending');
  assert.equal(patched, false);
});

test('checkout fails closed without a valid signed KYC assertion', async () => {
  await assert.rejects(() => initializePaystackCheckout({ reference: 'MSQ-TEST-3' }, {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only', PAYSTACK_SECRET_KEY: 'paystack-secret' },
    fetchImpl: async () => { throw new Error('Database should not be called before KYC'); }
  }), /KYC/);
});


test('quote-email checkout mode works without a KYC provider and uses only the approved order email', async () => {
  let paystackPayload;
  const result = await initializePaystackCheckout({ reference: 'MSQ-EMAIL-1' }, {
    env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only', PAYSTACK_SECRET_KEY: 'paystack-secret', PAYMENT_IDENTITY_MODE: 'quote_email' },
    fetchImpl: async (url, options = {}) => {
      if (url.includes('/rest/v1/mercysoul_orders?')) return response(200, [{ id: 'o-email', reference: 'MSQ-EMAIL-1', customer_name: 'Ada Customer', customer_email: 'ada@example.com', amount_ngn: 25000, amount_kobo: 2500000, currency: 'NGN', status: 'pending', metadata: { quote_status: 'approved' } }]);
      if (url.includes('/transaction/initialize')) { paystackPayload = JSON.parse(options.body); return response(200, { status: true, data: { authorization_url: 'https://checkout.paystack.test/abc', access_code: 'access-abc' } }); }
      if (options.method === 'PATCH') return response(204, {});
      throw new Error('Unexpected request');
    }
  });
  assert.equal(result.ok, true);
  assert.equal(paystackPayload.email, 'ada@example.com');
  assert.equal(paystackPayload.amount, 2500000);
});

test('checkout rejects a signed KYC assertion for a different customer', async () => {
  const previous = process.env.KYC_SIGNING_SECRET;
  process.env.KYC_SIGNING_SECRET = 'unit-test-kyc-secret';
  const expiresAt = new Date(Date.now() + 60_000).toISOString();
  const kycAssertion = { subject: 'other@example.com', reference: 'KYC-TEST-1', expiresAt };
  kycAssertion.signature = signKycAssertion(kycAssertion, process.env.KYC_SIGNING_SECRET);
  try {
    await assert.rejects(() => initializePaystackCheckout({ reference: 'MSQ-TEST-4', kycAssertion }, {
      env: { SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'server-only', PAYSTACK_SECRET_KEY: 'paystack-secret' },
      fetchImpl: async url => {
        if (url.includes('/rest/v1/mercysoul_orders?')) return response(200, [{ id: 'o-4', reference: 'MSQ-TEST-4', customer_email: 'ada@example.com', amount_kobo: 2500000, currency: 'NGN', status: 'pending', metadata: { quote_status: 'approved' } }]);
        throw new Error('Paystack must not be called for a KYC subject mismatch');
      }
    }), /does not match the quoted customer/);
  } finally {
    if (previous === undefined) delete process.env.KYC_SIGNING_SECRET;
    else process.env.KYC_SIGNING_SECRET = previous;
  }
});
