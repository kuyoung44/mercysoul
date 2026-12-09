# Supabase background worker — remediation and verification

## Confirmed root cause (2026-12-09)

The live `mercysoul-background` Edge Function returns HTTP 500 because its RPC helper unconditionally parses every response as JSON. The first RPC, `public.mercysoul_heartbeat(text,jsonb)`, returns `void`; PostgREST may return an empty body. The worker then throws `SyntaxError: Unexpected end of JSON input`. This exact error was confirmed in recent `net._http_response` records.

Separate security defects were also confirmed:
- The active 30-second cron job sends no `apikey` header.
- The deployed function has `verify_jwt=false` and does not authenticate the caller in its handler.
- `mercysoul_claim_audit_batch(text,integer)` is executable by `PUBLIC`, `anon`, and `authenticated`.

## Branch fix

- `src/worker/rpc-result.js` accepts successful `data: null` responses for void RPCs and sanitizes errors.
- `src/worker/rpc-result.test.js` covers void, row-returning, failed, and invalid RPC results.
- `supabase/functions/mercysoul-background/index.ts` uses `withSupabase({ auth: "secret" })` and `ctx.supabaseAdmin.rpc()`; it no longer parses empty response bodies or returns raw database error messages.
- `supabase/config.toml` disables platform JWT verification only for this function because the handler validates the service secret key.

## Production rollout — not yet approved or applied

Do not deploy the function alone: the current cron job sends no credentials and would be rejected by the new handler.

1. In Supabase Dashboard → Settings → API Keys, identify the project's **secret** key. Never place it in GitHub, source files, chat, or logs.
2. Add the secret key to Supabase Vault as `mercysoul_worker_api_key`; add the project URL as `mercysoul_project_url`. The live Vault was inspected and currently has no secrets under these names.
3. Deploy this function with `verify_jwt=false`. Its `withSupabase({ auth: "secret" })` handler validates the secret supplied on the `apikey` header.
4. Replace the existing job using the same job name and cadence so it sends the Vault secret:

```sql
select cron.schedule(
  'mercysoul-background-heartbeat',
  '30 seconds',
  $job$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets
              where name = 'mercysoul_project_url')
             || '/functions/v1/mercysoul-background',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (select decrypted_secret from vault.decrypted_secrets
                   where name = 'mercysoul_worker_api_key')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 5000
    );
  $job$
);
```

5. Restrict direct RPC execution to the service role after confirming the signatures:

```sql
revoke execute on function public.mercysoul_claim_audit_batch(text, integer)
  from public, anon, authenticated;
grant execute on function public.mercysoul_claim_audit_batch(text, integer) to service_role;

revoke execute on function public.mercysoul_heartbeat(text, jsonb)
  from public, anon, authenticated;
grant execute on function public.mercysoul_heartbeat(text, jsonb) to service_role;
```

6. Verify HTTP 200 from the next scheduled run, an advancing worker heartbeat, no new 500s, and no secret values in logs. Compare the audit queue before/after because the worker claims up to 10 rows.

## Rollback

If the authenticated worker fails, pause the job with `cron.unschedule(jobid)`, preserve logs and the `net._http_response` row, and diagnose the mismatch. Do not restore public EXECUTE grants as a workaround.

## Evidence boundaries

The 500 root cause, missing cron header, and broad RPC grants are confirmed by read-only inspection. This PR only prepares code and a runbook. No Vault secret was created, no cron job changed, no grant revoked, and no Edge Function deployed.

Supabase's documented service-to-service pattern uses a secret key on the `apikey` header and handler-side validation via `withSupabase({ auth: "secret" })`: [Securing Edge Functions](https://supabase.com/docs/guides/functions/auth) and [Scheduling Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions).
