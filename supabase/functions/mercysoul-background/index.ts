import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1";
import { unwrapRpcResult } from "../../../src/worker/rpc-result.js";

const WORKER = Deno.env.get("WORKER_NAME") ?? "mercysoul-background";

function safeCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return "WORKER_RPC_FAILURE";
}

async function callRpc(
  client: { rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> },
  name: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const result = await client.rpc(name, args);
  return unwrapRpcResult(name, result);
}

Deno.serve(withSupabase({ auth: "secret" }, async (_request, ctx) => {
  const started = Date.now();

  try {
    // This RPC is RETURNS void. Treating its empty response as JSON caused
    // "SyntaxError: Unexpected end of JSON input" on every scheduled run.
    await callRpc(ctx.supabaseAdmin, "mercysoul_heartbeat", {
      p_worker_name: WORKER,
      p_metadata: {
        mode: "PROTECTED",
        externalMutation: false,
        agentProtection: "enabled",
        behaviorVerification: "required",
      },
    });

    const jobs = await callRpc(ctx.supabaseAdmin, "mercysoul_claim_audit_batch", {
      p_worker_name: WORKER,
      p_limit: 10,
    });

    const rows = Array.isArray(jobs) ? jobs : [];
    const results = rows.map((job: Record<string, any>) => ({
      id: job.id,
      status: job.payload?.agent_id || job.payload?.agentId
        ? "observed_pending_verification"
        : "observed",
      stage: job.stage,
      agentProtection: job.payload?.agent_id || job.payload?.agentId
        ? "registered-agent-protection-required"
        : "not_applicable",
    }));

    await callRpc(ctx.supabaseAdmin, "mercysoul_heartbeat", {
      p_worker_name: WORKER,
      p_metadata: {
        mode: "PROTECTED",
        externalMutation: false,
        agentProtection: "enabled",
        behaviorVerification: "required",
        processed: results.length,
        durationMs: Date.now() - started,
      },
    });

    return Response.json({
      ok: true,
      worker: WORKER,
      mode: "PROTECTED",
      externalMutation: false,
      observed: results.length,
      results,
    });
  } catch (error) {
    console.error(JSON.stringify({
      event: "mercysoul_background_failed",
      worker: WORKER,
      code: safeCode(error),
      errorName: error instanceof Error ? error.name : "UnknownError",
    }));

    return Response.json({
      ok: false,
      worker: WORKER,
      code: "WORKER_UPSTREAM_FAILURE",
    }, { status: 502 });
  }
}));
