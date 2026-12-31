import crypto from 'node:crypto';

const TRACEPARENT_RE = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/i;

function boundedRate(value, fallback = 0.1) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : fallback;
}

export function parseTraceparent(value) {
  if (typeof value !== 'string') return null;
  const match = TRACEPARENT_RE.exec(value.trim());
  if (!match || /^0+$/.test(match[1]) || /^0+$/.test(match[2])) return null;
  return { traceId: match[1].toLowerCase(), parentSpanId: match[2].toLowerCase(), flags: Number.parseInt(match[3], 16) };
}

export function shouldSample(rate, random = Math.random) {
  return random() < boundedRate(rate);
}

export function shouldRecordTrace({ sampled, statusCode, durationMs, slowThresholdMs = 1000 }) {
  if (Number(statusCode) >= 500) return { record: true, reason: 'server_error' };
  if (Number(durationMs) >= slowThresholdMs) return { record: true, reason: 'slow_request' };
  return { record: Boolean(sampled), reason: sampled ? 'head_sampled' : 'not_sampled' };
}

export function tracingConfig(env = process.env) {
  return {
    enabled: String(env.MERCYSOUL_TRACING_ENABLED ?? 'true').toLowerCase() !== 'false',
    sampleRate: boundedRate(env.MERCYSOUL_TRACE_SAMPLE_RATE, 0.1),
    slowThresholdMs: Math.max(1, Number(env.MERCYSOUL_TRACE_SLOW_MS) || 1000),
    exporter: 'structured_console',
    propagation: 'w3c_trace_context',
    captureRequestBodies: false,
    captureQueryStrings: false,
  };
}

export function tracingMiddleware(req, res, next) {
  const settings = tracingConfig();
  if (!settings.enabled) return next();

  const incoming = parseTraceparent(req.get?.('traceparent') || req.headers?.traceparent);
  const traceId = incoming?.traceId || crypto.randomBytes(16).toString('hex');
  const spanId = crypto.randomBytes(8).toString('hex');
  const sampled = shouldSample(settings.sampleRate);
  const started = process.hrtime.bigint();

  req.traceContext = {
    traceId,
    spanId,
    parentSpanId: incoming?.parentSpanId || null,
    sampled,
  };
  res.setHeader('traceparent', `00-${traceId}-${spanId}-${sampled ? '01' : '00'}`);
  res.setHeader('x-trace-id', traceId);

  res.once('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    const decision = shouldRecordTrace({
      sampled,
      statusCode: res.statusCode,
      durationMs,
      slowThresholdMs: settings.slowThresholdMs,
    });
    if (!decision.record) return;

    console.log('[MercySoul Trace]', JSON.stringify({
      traceId,
      spanId,
      parentSpanId: incoming?.parentSpanId || null,
      requestId: req.requestId || null,
      method: req.method,
      route: req.route?.path || req.path || '/',
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      sampled,
      samplingReason: decision.reason,
      timestamp: new Date().toISOString(),
    }));
  });

  next();
}
