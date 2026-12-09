import test from 'node:test';
import assert from 'node:assert/strict';
import { extractGeminiText, classifyGeminiFailure } from './provider-response.js';

test('extracts only non-empty text parts from a valid Gemini candidate', () => {
  assert.equal(extractGeminiText({
    candidates: [{ content: { parts: [{ text: '  Hello ' }, { inline_data: {} }, { text: 'world  ' }] } }],
  }), 'Hello world');
});

test('rejects missing, malformed, and empty provider response content', () => {
  assert.equal(extractGeminiText(null), '');
  assert.equal(extractGeminiText({ candidates: [] }), '');
  assert.equal(extractGeminiText({ candidates: [{ content: { parts: [{ inline_data: {} }] } }] }), '');
  assert.equal(extractGeminiText({ candidates: [{ content: { parts: [] } }] }), '');
});

test('classifies provider throttling separately from upstream failure', () => {
  assert.deepEqual(classifyGeminiFailure(429), {
    statusCode: 429, code: 'PROVIDER_RATE_LIMITED', retryable: true,
  });
  assert.deepEqual(classifyGeminiFailure(503), {
    statusCode: 502, code: 'PROVIDER_UNAVAILABLE', retryable: true,
  });
  assert.deepEqual(classifyGeminiFailure(400), {
    statusCode: 502, code: 'PROVIDER_UNAVAILABLE', retryable: false,
  });
});
