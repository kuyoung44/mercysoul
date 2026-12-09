import { authorizeProposal } from './dominion-governance-engine.js';

export function evaluateEngineExecutionGate({ command, proposal, approval, now = Date.now() } = {}) {
  const normalizedCommand = typeof command === 'string' ? command.trim() : '';
  const expectedScope = normalizedCommand ? `engine.run:${normalizedCommand}` : '';

  if (!normalizedCommand || !proposal || proposal.action !== 'engine.run' || proposal.scope !== expectedScope) {
    return Object.freeze({
      handoffAllowed: false,
      executionAllowed: false,
      reasons: ['matching_governance_proposal_required'],
      authorization: null,
    });
  }

  const authorization = authorizeProposal(proposal, approval, now);
  return Object.freeze({
    handoffAllowed: authorization.authorized,
    executionAllowed: false,
    reasons: [...authorization.reasons],
    authorization,
  });
}
