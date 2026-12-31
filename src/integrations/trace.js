import crypto from 'node:crypto';

const ID_RE = /^[0-9a-f]{32}$/i;
const SPAN_RE = /^[0-9a-f]{16}$/i;

function safeLabel(value, fallback) {
  const label = String(value || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '_').slice(0, 64);
  return label || fallback;
}

export function createChildTraceContext(parent, { provider, operation } = {}) {
  if (!parent || !ID_RE.test(String(parent.traceId || '')) || !SPAN_RE.test(String(parent.spanId || ''))) return null;
  return {
    traceId: parent.traceId.toLowerCase(),
    spanId: crypto.randomBytes(8).toString('hex'),
    parentSpanId: parent.spanId.toLowerCase(),
    sampled: Boolean(parent.sampled),
    provider: safeLabel(provider, 'unknown_provider'),
    operation: safeLabel(operation, 'operation'),
  };
}

export function buildTraceparent(context) {
  if (!context || !ID_RE.test(String(context.traceId || '')) || !SPAN_RE.test(String(context.spanId || ''))) return null;
  return `00-${context.traceId}-${context.spanId}-${context.sampled ? '01' : '00'}`;
}

/**
 * Wrap a downstream integration operation in a child span.
 * The callback receives a W3C traceparent header for outbound propagation.
 * No URL, payload, credential, or provider response content is logged.
 */
export async function withIntegrationSpan(parent, labels, callback, options = {}) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  const span = createChildTraceContext(parent, labels);
  if (!span) return callback({ traceparent: null, traceContext: null });

  const started = process.hrtime.bigint();
  let failed = false;
  try {
    return await callback({ traceparent: buildTraceparent(span), traceContext: span });
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    const slowThresholdMs = Math.max(1, Number(options.slowThresholdMs ?? process.env.MERCYSOUL_TRACE_SLOW_MS) || 1000);
    if (span.sampled || failed || durationMs >= slowThresholdMs) {
      console.log('[MercySoul Integration Span]', JSON.stringify({
        traceId: span.traceId,
        spanId: span.spanId,
        parentSpanId: span.parentSpanId,
        provider: span.provider,
        operation: span.operation,
        durationMs: Number(durationMs.toFixed(2)),
        outcome: failed ? 'error' : 'ok',
        sampled: span.sampled,
        samplingReason: failed ? 'operation_error' : durationMs >= slowThresholdMs ? 'slow_operation' : 'parent_sampled',
        timestamp: new Date().toISOString(),
      }));
    }
  }
}
