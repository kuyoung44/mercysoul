import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTraceparent, createChildTraceContext, withIntegrationSpan } from './trace.js';

const parent = {
  traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
  spanId: '00f067aa0ba902b7',
  sampled: true,
};

test('creates child span linked to the incoming request span', () => {
  const child = createChildTraceContext(parent, { provider: 'Notion', operation: 'pages.read' });
  assert.equal(child.traceId, parent.traceId);
  assert.equal(child.parentSpanId, parent.spanId);
  assert.notEqual(child.spanId, parent.spanId);
  assert.equal(child.provider, 'notion');
  assert.equal(child.operation, 'pages.read');
});

test('rejects malformed parent context and builds W3C traceparent', () => {
  assert.equal(createChildTraceContext({ traceId: 'bad', spanId: parent.spanId }), null);
  const child = createChildTraceContext(parent, { provider: 'dropbox', operation: 'files.read' });
  assert.match(buildTraceparent(child), /^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
  assert.equal(buildTraceparent(null), null);
});

test('passes outbound trace context to the integration callback', async () => {
  let received;
  const result = await withIntegrationSpan(parent, { provider: 'Google Calendar', operation: 'events.read' }, async (context) => {
    received = context;
    return 'read-only-result';
  });
  assert.equal(result, 'read-only-result');
  assert.match(received.traceparent, /^00-/);
  assert.equal(received.traceContext.parentSpanId, parent.spanId);
});

test('does not require a trace context to run an operation', async () => {
  const result = await withIntegrationSpan(null, { provider: 'notion' }, async ({ traceparent }) => {
    assert.equal(traceparent, null);
    return 'ok';
  });
  assert.equal(result, 'ok');
});

test('rethrows downstream errors without logging payloads through the span contract', async () => {
  await assert.rejects(
    withIntegrationSpan(parent, { provider: 'miro', operation: 'boards.read' }, async () => {
      throw new Error('provider failed');
    }),
    /provider failed/,
  );
});
