# Vision Brain provider reliability

The Responses API client uses a 15-second request timeout and disables automatic
retries so the application has a predictable upper bound on provider waiting.
Provider failures are normalized to safe, non-secret-bearing error messages.

Every provider response must contain a non-empty response ID and an output array.
Only the declared read-only `get_mercy_soul_status` function call is accepted.
Its call ID and empty JSON argument object are validated before application-side
execution. Invalid responses and unsupported tool calls stop the turn.

The reliability unit tests cover timeout classification, unavailable providers,
rate limiting, malformed response shapes, unsupported/incomplete tool calls,
malformed arguments, and redaction of raw provider error details.

These controls improve the provider boundary; they do not establish live provider
availability, production deployment, durable audit persistence, or an installed
external execution adapter. Guardian authorization remains a separate gate, and
this module does not execute consequential external mutations.
