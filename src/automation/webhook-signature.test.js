import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyWhatsAppSignature } from '../whatsapp-cloud.js';
import { verifyFacebookSignature } from '../facebook-messenger.js';

const secret = 'test-only-meta-app-secret';
const payload = '{"object":"page","entry":[]}';
const signature = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');

test('WhatsApp webhook rejects requests when the app secret is missing', () => {
  assert.equal(verifyWhatsAppSignature(payload, signature, ''), false);
});

test('Facebook webhook rejects requests when the app secret is missing', () => {
  assert.equal(verifyFacebookSignature(payload, signature, ''), false);
});

test('both webhook handlers accept a valid HMAC signature', () => {
  assert.equal(verifyWhatsAppSignature(payload, signature, secret), true);
  assert.equal(verifyFacebookSignature(payload, signature, secret), true);
});

test('both webhook handlers reject invalid signatures', () => {
  assert.equal(verifyWhatsAppSignature(payload, 'sha256=invalid', secret), false);
  assert.equal(verifyFacebookSignature(payload, 'sha256=invalid', secret), false);
  assert.equal(verifyWhatsAppSignature(payload, undefined, secret), false);
  assert.equal(verifyFacebookSignature(payload, undefined, secret), false);
});
