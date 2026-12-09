# Supabase background worker — remediation and verification

## Confirmed root cause (2026-12-09)

The live `mercysoul-background` Edge Function returns HTTP 500 because its shared `rpc()` helper unconditionally calls `response.json()`. The first RPC, `public.mercysoul_heartbeat(text,jsonb)`, returns `void`; PostgREST can therefore return an empty response. The worker then throws:

```
SyntaxError: Unexpected end of JSON input
```

This was confirmed from recent rows in `net._http_response` (repeated 500 responses with that exact body). It is not an inferred provider or network failure.

The current scheduled job also invokes the function every 30 seconds without an `apikey` header. The function has `verify_jwt=false` and no application-level caller authentication. The worker RPC `mercysoul_claim_audit_batch(text,integer)` is currently executable by `PUBLIC`, `anon`, and `authenticated`. These are separate security defects and must be fixed as part of the same controlled rollout.

## Code change in this branch

- Added `src/worker/rpc-result.js`, which handles `data: null` as a successful void RPC and converts provider errors to sanitized error codes.
- Added Node tests for void results, row results, failed RPCs, and invalid envelopes.
- Added `supabase/functions/mercysoul-background/index.ts` using the current Supabase `withSupabase({ auth: "secret" })` service-to-service pattern. It uses `ctx.supabaseAdmin.rpc()`, handles void RPC results correctly, and does not return raw database error messages to callers.
- Added a function-specific `verify_jwt=false` setting. This is intentional only because the function validates the project secret key at the handler layer.

## Required production rollout — approval required

No live Supabase change has been made. Do not deploy the function by itself: the current cron job does not send credentials and would then be rejected.

1. In Supabase Dashboard → Settings → API Keys, identify the project's **secret** key. Do not paste it into GitHub, source files, chat, or logs.
2. Add it to Supabase Vault under the exact name `mercysoul_worker_api_key`. Add the project URL under `mercysoul_project_url`. The live Vault was inspected and currently contains no secrets with these names.
3. Deploy this branch's `mercysoul-background` function with `verify_jwt=false`. The function's `withSupabase({ auth: "secret" })` handler validates the secret key supplied on the `apikey` header.
4. Replace the existing `mercysoul-background-heartbeat` cron command using `cron.schedule` (same job name and cadence) so it reads the two Vault values and sends the secret in the `apikey` header:

```sql
select cron.schedule(
  'mercysoul-background-heartbeat',
  '30 seconds',
  $job$
    select net.http_post(
      url := (select decrypted_secret
              from vault.decrypted_secrets
              where name = 'mercysoul_project_url')
             || '/functions/v1/mercysoul-background',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (select decrypted_secret
                   from vault.decrypted_secrets
                   where name = 'mercysoul_worker_api_key')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 5000
    );
  $job$
);
```

5. Restrict direct RPC access. Review function signatures first; for the currently verified signatures, the intended service-only grants are:

```sql
revoke execute on function public.mercysoul_claim_audit_batch(text, integer)
  from public, anon, authenticated;
grant execute on function public.mercysoul_claim_audit_batch(text, integer)
  to service_role;

revoke execute on function public.mercysoul_heartbeat(text, jsonb)
  from public, anon, authenticated;
grant execute on function public.mercysoul_heartbeat(text, jsonb)
  to service_role;
```

6. Verify the next scheduled invocation returns HTTP 200, the worker heartbeat timestamp advances, no new 500s appear, and the function logs contain no secret values. Check the queue's before/after state because the worker claims up to 10 queued audit rows.

## Rollback

If the authenticated worker fails after rollout, pause the cron job with the supported `cron.unschedule(jobid)` function, preserve the function logs and `net._http_response` record, and restore the last known-good function version only after the caller/auth mismatch is understood. Do not restore public EXECUTE grants as a workaround.

## Evidence boundaries

- The HTTP 500 cause is confirmed as empty-body JSON parsing after the void heartbeat RPC.
- The missing cron `apikey` header and overly broad RPC grants are separately confirmed from live read-only inspection.
- The branch code and runbook are prepared only. No Vault secret was created, no cron job was changed, no grant was revoked, and no Edge Function was deployed.
- Supabase recommends using a secret key on the `apikey` header for cron/worker calls, `verify_jwt=false` for this service-to-service pattern, and application-level secret validation such as `withSupabase({ auth: "secret" })`. See [Securing Edge Functions](https://supabase.com/docs/guides/functions/auth) and [Scheduling Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions).
