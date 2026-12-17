import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { isMatchingPaystackTransaction, paystackStatus, supabaseHeaders, verifyPaystackWebhookSignature } from './paystack-commerce.js';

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


test('new Supabase secret key is sent only as an API key, never as a Bearer JWT', () => {
  const names = ['SUPABASE_SECRET_KEY','SUPABASE_SERVICE_ROLE_KEY'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_unit_test';
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const headers = supabaseHeaders();
    assert.equal(headers.apikey, 'sb_secret_unit_test');
    assert.equal('Authorization' in headers, false);
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});

test('legacy Supabase service role key retains the Bearer JWT header', () => {
  const names = ['SUPABASE_SECRET_KEY','SUPABASE_SERVICE_ROLE_KEY'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  delete process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'legacy-service-role-unit-test';
  try {
    const headers = supabaseHeaders();
    assert.equal(headers.apikey, 'legacy-service-role-unit-test');
    assert.equal(headers.Authorization, 'Bearer legacy-service-role-unit-test');
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});
