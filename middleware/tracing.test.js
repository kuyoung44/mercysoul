import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTraceparent, shouldRecordTrace, shouldSample, tracingConfig } from './tracing.js';

test('parses valid W3C traceparent and rejects invalid identifiers', () => {
  assert.deepEqual(parseTraceparent('00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01'), {
    traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
    parentSpanId: '00f067aa0ba902b7',
    flags: 1,
  });
  assert.equal(parseTraceparent('invalid'), null);
  assert.equal(parseTraceparent('00-00000000000000000000000000000000-00f067aa0ba902b7-01'), null);
});

test('head sampling is bounded and deterministic under a supplied random source', () => {
  assert.equal(shouldSample(0.1, () => 0.05), true);
  assert.equal(shouldSample(0.1, () => 0.5), false);
  assert.equal(shouldSample(4, () => 0.99), true);
  assert.equal(shouldSample(-1, () => 0), false);
});

test('server errors and slow requests are always retained', () => {
  assert.deepEqual(shouldRecordTrace({ sampled: false, statusCode: 503, durationMs: 10 }), { record: true, reason: 'server_error' });
  assert.deepEqual(shouldRecordTrace({ sampled: false, statusCode: 200, durationMs: 1200 }), { record: true, reason: 'slow_request' });
  assert.equal(shouldRecordTrace({ sampled: false, statusCode: 200, durationMs: 20 }).record, false);
  assert.equal(shouldRecordTrace({ sampled: true, statusCode: 200, durationMs: 20 }).record, true);
});

test('tracing config defaults to ten percent sampling without payload capture', () => {
  const settings = tracingConfig({});
  assert.equal(settings.enabled, true);
  assert.equal(settings.sampleRate, 0.1);
  assert.equal(settings.slowThresholdMs, 1000);
  assert.equal(settings.captureRequestBodies, false);
  assert.equal(settings.captureQueryStrings, false);
});
