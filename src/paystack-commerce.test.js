import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { isMatchingPaystackTransaction, verifyPaystackWebhookSignature } from './paystack-commerce.js';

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
