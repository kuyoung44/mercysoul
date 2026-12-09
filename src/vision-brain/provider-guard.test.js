import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStatusToolCall,
  normalizeProviderError,
  parseStatusToolArguments,
  validateResponsesApiResponse,
  VISION_BRAIN_PROVIDER_TIMEOUT_MS,
  VisionBrainProviderError,
} from './provider-guard.js';

test('provider timeout is bounded', () => {
  assert.equal(VISION_BRAIN_PROVIDER_TIMEOUT_MS, 15_000);
  const error = normalizeProviderError({ name: 'APIConnectionTimeoutError' });
  assert.equal(error.code, 'provider_timeout');
  assert.match(error.message, /too long/);
});

test('provider unavailable and rate limits receive safe messages', () => {
  assert.equal(normalizeProviderError({ status: 503 }).code, 'provider_unavailable');
  assert.equal(normalizeProviderError({ status: 429 }).code, 'provider_rate_limited');
});

test('raw provider error details are not exposed', () => {
  const error = normalizeProviderError(new Error('secret-token-value'));
  assert.equal(error.code, 'provider_request_failed');
  assert.doesNotMatch(error.message, /secret-token-value/);
});

test('malformed provider response is rejected', () => {
  assert.throws(
    () => validateResponsesApiResponse({ id: 'resp_1', output: null }),
    (error) => error instanceof VisionBrainProviderError && error.code === 'invalid_provider_response'
  );
  assert.throws(() => validateResponsesApiResponse({ output: [] }), /invalid response/i);
});

test('unsupported or incomplete tool calls are rejected', () => {
  assert.throws(
    () => getStatusToolCall({ id: 'resp_1', output: [{ type: 'function_call', name: 'delete_everything', call_id: 'c1' }] }),
    /unsupported tool/i
  );
  assert.throws(
    () => getStatusToolCall({ id: 'resp_1', output: [{ type: 'function_call', name: 'get_mercy_soul_status' }] }),
    /incomplete tool/i
  );
});

test('only an empty JSON object is accepted for the read-only status tool', () => {
  assert.deepEqual(parseStatusToolArguments({ arguments: '{}' }), {});
  assert.throws(() => parseStatusToolArguments({ arguments: '{"scope":"*"}' }), /accepts no arguments/i);
  assert.throws(() => parseStatusToolArguments({ arguments: '{bad json' }), /malformed tool arguments/i);
});
