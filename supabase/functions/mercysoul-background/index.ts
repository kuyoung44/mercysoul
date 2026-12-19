import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1";

const WORKER = Deno.env.get("WORKER_NAME") ?? "mercysoul-background";

function unwrapRpcResult(name: string, result: { data: unknown; error: unknown }): unknown {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new TypeError(`${name} returned an invalid RPC result envelope`);
  }
  if (result.error) {
    const code = result.error && typeof result.error === "object" && "code" in result.error
      ? String((result.error as { code: unknown }).code)
      : "WORKER_RPC_FAILURE";
    throw Object.assign(new Error(`${name} failed`), { code });
  }
  return result.data ?? null;
}

async function callRpc(
  client: { rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> },
  name: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  return unwrapRpcResult(name, await client.rpc(name, args));
}

Deno.serve(withSupabase({ auth: "secret" }, async (_request, ctx) => {
  const started = Date.now();
  try {
    // mercysoul_heartbeat RETURNS void; a successful RPC may resolve with data=null.
    await callRpc(ctx.supabaseAdmin, "mercysoul_heartbeat", {
      p_worker_name: WORKER,
      p_metadata: { mode: "PROTECTED", externalMutation: false, agentProtection: "enabled", behaviorVerification: "required" },
    });
    const jobs = await callRpc(ctx.supabaseAdmin, "mercysoul_claim_audit_batch", {
      p_worker_name: WORKER,
      p_limit: 10,
    });
    const rows = Array.isArray(jobs) ? jobs : [];
    const results = rows.map((job: Record<string, any>) => ({
      id: job.id,
      status: job.payload?.agent_id || job.payload?.agentId ? "observed_pending_verification" : "observed",
      stage: job.stage,
      agentProtection: job.payload?.agent_id || job.payload?.agentId ? "registered-agent-protection-required" : "not_applicable",
    }));
    await callRpc(ctx.supabaseAdmin, "mercysoul_heartbeat", {
      p_worker_name: WORKER,
      p_metadata: {
        mode: "PROTECTED", externalMutation: false, agentProtection: "enabled",
        behaviorVerification: "required", processed: results.length, durationMs: Date.now() - started,
      },
    });
    return Response.json({ ok: true, worker: WORKER, mode: "PROTECTED", externalMutation: false, observed: results.length, results });
  } catch (error) {
    console.error(JSON.stringify({
      event: "mercysoul_background_failed",
      worker: WORKER,
      code: error && typeof error === "object" && "code" in error
        ? String((error as { code: unknown }).code)
        : "WORKER_RPC_FAILURE",
      errorName: error instanceof Error ? error.name : "UnknownError",
    }));
    return Response.json({ ok: false, worker: WORKER, code: "WORKER_UPSTREAM_FAILURE" }, { status: 502 });
  }
}));
