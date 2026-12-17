import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { isMatchingPaystackTransaction, paystackStatus, verifyPaystackWebhookSignature } from './paystack-commerce.js';

const body = Buffer.from('{"event":"charge.success","data":{"reference":"MSQ-1234567890-ABCDEF"}}');
const webhookSecret = 'whsec_test_signing_secret_for_unit_tests';
const apiSecret = 'sk_test_unit_test_secret';

function sign(value, key) {
  return crypto.createHmac('sha512', key).update(value).digest('hex');
}

test('accepts a valid timestamped Paystack-Signature', () => {
  const timestamp = 1_800_000_000;
  const digest = sign(Buffer.concat([Buffer.from(String(timestamp) + '.'), body]), webhookSecret);
  const header = 't=' + timestamp + ',v1=whk_test:' + digest;
  assert.equal(verifyPaystackWebhookSignature({
    rawBody: body,
    signatureHeader: header,
    signingSecret: webhookSecret,
    now: timestamp,
  }), true);
});

test('rejects a stale timestamped webhook signature', () => {
  const timestamp = 1_800_000_000;
  const digest = sign(Buffer.concat([Buffer.from(String(timestamp) + '.'), body]), webhookSecret);
  assert.equal(verifyPaystackWebhookSignature({
    rawBody: body,
    signatureHeader: 't=' + timestamp + ',v1=whk_test:' + digest,
    signingSecret: webhookSecret,
    now: timestamp + 301,
  }), false);
});

test('rejects a modified webhook body', () => {
  const timestamp = 1_800_000_000;
  const digest = sign(Buffer.concat([Buffer.from(String(timestamp) + '.'), body]), webhookSecret);
  assert.equal(verifyPaystackWebhookSignature({
    rawBody: Buffer.from(body.toString() + ' '),
    signatureHeader: 't=' + timestamp + ',v1=whk_test:' + digest,
    signingSecret: webhookSecret,
    now: timestamp,
  }), false);
});

test('supports legacy X-Paystack-Signature while a secret key is active', () => {
  assert.equal(verifyPaystackWebhookSignature({
    rawBody: body,
    legacySignature: sign(body, apiSecret),
    secretKey: apiSecret,
  }), true);
});

test('requires success, exact reference, exact kobo amount and NGN currency', () => {
  const order = { reference: 'MSQ-1234567890-ABCDEF', amount_kobo: 1250000 };
  const transaction = { status: 'success', reference: order.reference, amount: 1250000, currency: 'NGN' };
  assert.equal(isMatchingPaystackTransaction(order, transaction), true);
  assert.equal(isMatchingPaystackTransaction(order, { ...transaction, amount: 1250001 }), false);
  assert.equal(isMatchingPaystackTransaction(order, { ...transaction, currency: 'USD' }), false);
  assert.equal(isMatchingPaystackTransaction(order, { ...transaction, status: 'pending' }), false);
  assert.equal(isMatchingPaystackTransaction(order, { ...transaction, reference: 'another-reference' }), false);
});


test('checkout remains disabled without server secrets and database credentials', () => {
  const names = ['PAYSTACK_SECRET_KEY','PAYSTACK_WEBHOOK_SECRET','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','VERCEL_ENV'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  for (const name of names) delete process.env[name];
  try {
    assert.equal(paystackStatus().checkoutEnabled, false);
    assert.equal(paystackStatus().environment, 'unconfigured');
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});

test('preview checkout accepts only test keys with server-side database credentials', () => {
  const names = ['PAYSTACK_SECRET_KEY','PAYSTACK_WEBHOOK_SECRET','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','VERCEL_ENV'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  Object.assign(process.env, {
    PAYSTACK_SECRET_KEY: 'sk_test_preview_unit_test',
    PAYSTACK_WEBHOOK_SECRET: 'whsec_preview_unit_test',
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service-role-unit-test',
    VERCEL_ENV: 'preview',
  });
  try {
    assert.equal(paystackStatus().checkoutEnabled, true);
    process.env.PAYSTACK_SECRET_KEY = 'sk_live_not_allowed_in_preview';
    assert.equal(paystackStatus().checkoutEnabled, false);
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});

test('production checkout requires a live key', () => {
  const names = ['PAYSTACK_SECRET_KEY','PAYSTACK_WEBHOOK_SECRET','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','VERCEL_ENV'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  Object.assign(process.env, {
    PAYSTACK_SECRET_KEY: 'sk_test_preview_unit_test',
    PAYSTACK_WEBHOOK_SECRET: 'whsec_live_unit_test',
    SUPABASE_URL: 'https://example.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'service-role-unit-test',
    VERCEL_ENV: 'production',
  });
  try {
    assert.equal(paystackStatus().checkoutEnabled, false);
    process.env.PAYSTACK_SECRET_KEY = 'sk_live_production_unit_test';
    assert.equal(paystackStatus().checkoutEnabled, true);
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});
