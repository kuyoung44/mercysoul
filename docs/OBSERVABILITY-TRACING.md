# MercySoul tracing and sampling

## Scope
Lightweight request tracing for the Express service, designed for Vercel logs and zero-cost operation. This is request-level tracing, not a claim of a full OpenTelemetry SDK or vendor trace backend.

## Propagation
- Accepts valid W3C `traceparent` headers.
- Preserves the incoming trace ID and creates a new local span ID.
- Returns `traceparent` and `x-trace-id` response headers.
- Generates a trace ID when none is supplied.

## Sampling
Environment variables:
- `MERCYSOUL_TRACING_ENABLED=true` (default)
- `MERCYSOUL_TRACE_SAMPLE_RATE=0.1` (default, bounded 0..1)
- `MERCYSOUL_TRACE_SLOW_MS=1000` (default)

A request is recorded when it is head-sampled, returns HTTP 5xx, or exceeds the slow-request threshold. Errors and slow requests are retained regardless of the head-sampling decision.

## Privacy
Trace records include route path, method, status, duration, trace/span identifiers, and timestamp. They exclude request bodies, query strings, authorization headers, cookies, and raw IP addresses. Existing security and governance audit events are independent and must not be sampled by this feature.

## Verification
Run `npm test`. Tests cover W3C parsing, sampling bounds, error/slow retention, and privacy-safe defaults.

## Limitations
The console exporter relies on platform log collection. There is no external collector, trace search UI, distributed span instrumentation for downstream providers, or production sampling telemetry in this milestone.
