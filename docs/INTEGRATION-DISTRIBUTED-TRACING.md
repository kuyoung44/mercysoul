# Integration child-span tracing

## Purpose
Build on the request-level W3C tracing in `middleware/tracing.js` by giving each downstream integration operation a child span.

## Usage
Wrap a future provider adapter operation with `withIntegrationSpan(req.traceContext, { provider, operation }, callback)`. The callback receives:
- `traceparent`: W3C context to attach to an outbound request when the provider supports trace propagation.
- `traceContext`: the child trace/span identifiers for internal correlation.

Example:

```js
const result = await withIntegrationSpan(
  req.traceContext,
  { provider: 'notion', operation: 'pages.read' },
  ({ traceparent }) => notionClient.readPages({ headers: traceparent ? { traceparent } : {} }),
);
```

## Recording and privacy
- Child spans share the parent trace ID and point to the parent request span.
- Parent sampling is inherited.
- Failed and slow downstream operations are retained even when the parent was not sampled.
- Logs contain only trace identifiers, bounded provider/operation labels, duration, outcome, and timestamp.
- URLs, query strings, request/response bodies, credentials, and raw error messages are not logged.

## Scope and limitations
This is a small internal span helper, not an OpenTelemetry SDK or external collector. It does not create provider connections or invoke provider APIs. Provider-specific adapters must explicitly adopt the helper. No write capability is introduced.
