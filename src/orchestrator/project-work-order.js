import crypto from 'node:crypto';
import { routeCommand } from './router.js';
import { getAdapter } from './adapters.js';

const SENSITIVE_ACTIONS = [
  { pattern: /\b(send|publish|post|message|email)\b/i, risk: 'R2', reason: 'External communication or publication' },
  { pattern: /\b(pay|purchase|buy|refund|transfer|charge|subscribe)\b/i, risk: 'R3', reason: 'Financial consequence' },
  { pattern: /\b(delete|drop|destroy|production migration|deploy to production|change credentials|grant access)\b/i, risk: 'R4', reason: 'Destructive, production, or access-control consequence' },
];

function highestRisk(command, tools) {
  const risks = tools.map((tool) => tool.risk);
  let risk = risks.includes('financial-write') ? 'R3' : risks.some((item) => ['high-write', 'write'].includes(item)) ? 'R1' : 'R0';
  let reason = risk === 'R1' ? 'Workspace or provider write may be involved' : 'Read-only or local planning';
  for (const item of SENSITIVE_ACTIONS) {
    if (item.pattern.test(command)) {
      const rank = Number(item.risk.slice(1));
      if (rank > Number(risk.slice(1))) { risk = item.risk; reason = item.reason; }
    }
  }
  return { risk, reason };
}

export function createProjectWorkOrder(command, options = {}) {
  const request = String(command || '').trim();
  if (!request) throw new Error('command is required');
  if (request.length > 10000) throw new Error('command must be 10000 characters or fewer');

  const routed = routeCommand(request);
  const classification = highestRisk(request, routed.selectedTools);
  const selectedTools = routed.selectedTools.map(({ id, provider, capabilities, risk }) => ({ id, provider, capabilities, risk, adapterInstalled: Boolean(getAdapter(id)) }));
  const missingAdapters = selectedTools.filter((tool) => !tool.adapterInstalled);
  const requiresApproval = classification.risk >= 'R2' || routed.requiresApproval;
  const now = new Date().toISOString();

  return {
    schema_version: '1.0',
    task_id: options.taskId || `ms-project-${crypto.randomUUID()}`,
    request,
    outcome: options.outcome ? String(options.outcome).slice(0, 5000) : request,
    project_type: options.projectType || 'general',
    status: requiresApproval ? 'awaiting_approval' : 'in_progress',
    risk_class: classification.risk,
    risk_reason: classification.reason,
    created_at: now,
    acceptance_criteria: [
      { criterion: 'All requested deliverables are identified and present', status: 'pending' },
      { criterion: 'Applicable functional and quality checks pass', status: 'pending' },
      { criterion: 'Final status and evidence are reported accurately', status: 'pending' },
    ],
    selected_tools: selectedTools,
    dependencies: missingAdapters.length
      ? missingAdapters.map((tool) => ({ name: `${tool.provider} execution adapter`, status: 'missing', details: `The ${tool.id} provider is registered for routing, but no execution adapter is installed.` }))
      : selectedTools.length ? [] : [{ name: 'Required execution adapter', status: 'missing', details: 'No provider matched automatically; manual capability discovery is required.' }],
    approval: { required: requiresApproval || routed.requiresApproval, granted: false, scope: null },
    execution: { started: false, performed: false, reason: requiresApproval ? 'Approval is required before provider execution.' : 'Work order created; this endpoint plans but does not execute provider actions.' },
  };
}
