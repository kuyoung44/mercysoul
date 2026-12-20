import crypto from 'node:crypto';
import { persistEvent, supabaseStatus } from '../supabase.js';
import { routeCommand } from '../orchestrator/router.js';
import { createCommandTask } from '../agent/command-center.js';
import { executeOrchestrationTask } from '../orchestrator/executor.js';
import { interpretDominionCommand } from '../command-language.js';
import { engineCanExecute, shutdownGate } from './shutdown-gate.js';

export const ENGINE_LIFECYCLE = Object.freeze([
  'STOP',
  'VERIFY',
  'AUTHORIZE',
  'EXECUTE',
  'VERIFY_RESULT',
  'AUDIT',
]);

async function recordLifecycleEvent(event) {
  const persistence = supabaseStatus();

  try {
    const result = await persistEvent(event);
    if (persistence.durablePersistenceRequired && !result.persisted) {
      throw new Error('Required durable audit persistence did not confirm the event');
    }
    return result;
  } catch (error) {
    if (persistence.durablePersistenceRequired) throw error;
    console.error('[MercySoul Engine] audit event was not durably persisted:', error.message);
    return { persisted: false, error: error.message };
  }
}

export function engineStatus() {
  const persistence = supabaseStatus();
  return {
    name: 'MercySoul Engine',
    version: '1.0.0',
    mode: 'execution-control-plane',
    lifecycle: ENGINE_LIFECYCLE,
    commandLanguage: { name: 'MercySoul Dominion Command Language', version: '1.0.0', enabled: true },
    aiIsComponent: true,
    authorityExpansion: false,
    durableAudit: persistence.configured,
    auditPersistence: {
      provider: persistence.provider,
      configured: persistence.configured,
      required: persistence.durablePersistenceRequired,
      healthy: persistence.healthy,
      eventsTable: persistence.eventsTable,
    },
    executionRequiresExplicitAuthorization: true,
    shutdown: shutdownGate(),
  };
}

export async function runEngine(command, options = {}) {
  const text = String(command || '').trim();
  if (!text) throw new Error('command is required');

  const executionId = crypto.randomUUID();
  const shutdown = shutdownGate();

  if (!engineCanExecute()) {
    await recordLifecycleEvent({
      eventType: 'engine_shutdown',
      requestId: executionId,
      payload: { phase: 'DISABLED', reason: shutdown.reason, shutdownUntil: shutdown.shutdownUntil },
    });
    return {
      ok: false,
      execution: 'disabled',
      executionId,
      lifecycle: ENGINE_LIFECYCLE,
      shutdown,
    };
  }

  const commandInterpretation = interpretDominionCommand(text);
  const plan = routeCommand(commandInterpretation.routingText);
  plan.originalCommand = text;
  plan.commandAliases = [...commandInterpretation.recognized];
  plan.commandMode = commandInterpretation.mode;
  const requestedWrite = options.execute === true;

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: {
      phase: 'STOP',
      command: text,
      commandAliases: commandInterpretation.recognized,
      commandMode: commandInterpretation.mode,
    },
  });

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: {
      phase: 'VERIFY',
      selectedTools: plan.selectedTools.map(t => t.id),
      requiresApproval: plan.requiresApproval,
      commandAliases: commandInterpretation.recognized,
    },
  });

  if (plan.requiresApproval && !requestedWrite) {
    return {
      ok: true,
      execution: 'approval-required',
      executionId,
      lifecycle: ENGINE_LIFECYCLE,
      plan,
      commandInterpretation,
    };
  }

  if (requestedWrite !== true) {
    return {
      ok: true,
      execution: 'plan-only',
      executionId,
      lifecycle: ENGINE_LIFECYCLE,
      plan,
      commandInterpretation,
    };
  }

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: { phase: 'AUTHORIZE', authorized: true },
  });

  const accepted = await createCommandTask(commandInterpretation.routingText, {
    agents: options.agents,
    priority: options.priority,
  });

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: { phase: 'EXECUTE', taskId: accepted.task.id },
  });

  const result = await executeOrchestrationTask(accepted.task.id, {
    payload: options.payload || {},
    continueOnError: options.continueOnError === true,
  });

  const verified = result.halted !== true && result.results.every(item => item.ok);

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: {
      phase: 'VERIFY_RESULT',
      verified,
      taskId: accepted.task.id,
      results: result.results.map(item => ({
        provider: item.provider,
        action: item.action,
        ok: item.ok,
      })),
    },
  });

  await recordLifecycleEvent({
    eventType: 'engine_lifecycle',
    requestId: executionId,
    payload: { phase: 'AUDIT', verified, taskId: accepted.task.id },
  });

  return {
    ok: verified,
    execution: verified ? 'completed-and-verified' : 'completed-with-errors',
    executionId,
    lifecycle: ENGINE_LIFECYCLE,
    plan,
    commandInterpretation,
    ...result,
    verified,
  };
}
