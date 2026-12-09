import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRequest } from './dominion-governance-engine.js';
import { evaluateEngineExecutionGate } from './dominion-execution-gate.js';

function makeProposal(command = 'deploy Vercel preview') {
  return evaluateRequest({
    action: 'engine.run',
    scope: `engine.run:${command}`,
    owner: 'authenticated-admin',
    issue: 'guardian-gate-test',
    repoPermission: true,
    externalMutation: true,
  });
}

function makeApproval(proposal, expiresAt = new Date(Date.now() + 60_000).toISOString()) {
  return {
    approved: true,
    approver: 'admin-reviewer',
    scope: proposal.scope,
    proposalId: proposal.proposalId,
    reason: 'Approved exact preview deployment',
    approvalId: 'approval-guardian-test',
    expiresAt,
  };
}

test('blocks execution handoff when proposal or approval is absent', () => {
  const result = evaluateEngineExecutionGate({ command: 'deploy Vercel preview' });
  assert.equal(result.handoffAllowed, false);
  assert.equal(result.executionAllowed, false);
  assert.ok(result.reasons.includes('matching_governance_proposal_required'));
});

test('blocks a proposal whose scope does not match the exact command', () => {
  const proposal = makeProposal('deploy Vercel preview');
  const result = evaluateEngineExecutionGate({
    command: 'deploy production',
    proposal,
    approval: makeApproval(proposal),
  });
  assert.equal(result.handoffAllowed, false);
  assert.ok(result.reasons.includes('matching_governance_proposal_required'));
});

test('blocks missing, expired, mismatched, or altered approvals', () => {
  const proposal = makeProposal();
  assert.equal(evaluateEngineExecutionGate({ command: 'deploy Vercel preview', proposal }).handoffAllowed, false);
  const expired = evaluateEngineExecutionGate({
    command: 'deploy Vercel preview',
    proposal,
    approval: makeApproval(proposal, new Date(Date.now() - 1).toISOString()),
  });
  assert.equal(expired.handoffAllowed, false);
  assert.ok(expired.reasons.includes('approval_expired_or_invalid'));
  const wrongScope = evaluateEngineExecutionGate({
    command: 'deploy Vercel preview',
    proposal,
    approval: { ...makeApproval(proposal), scope: 'engine.run:deploy production' },
  });
  assert.equal(wrongScope.handoffAllowed, false);
  assert.ok(wrongScope.reasons.includes('approval_scope_mismatch'));
  const altered = { ...proposal, scope: 'engine.run:delete database' };
  const tampered = evaluateEngineExecutionGate({
    command: 'deploy Vercel preview',
    proposal: altered,
    approval: makeApproval(proposal),
  });
  assert.equal(tampered.handoffAllowed, false);
});

test('accepts exact unexpired approval for handoff but never claims execution', () => {
  const command = 'deploy Vercel preview';
  const proposal = makeProposal(command);
  const result = evaluateEngineExecutionGate({
    command,
    proposal,
    approval: makeApproval(proposal),
  });
  assert.equal(result.handoffAllowed, true);
  assert.equal(result.executionAllowed, false);
  assert.equal(result.authorization.nextStep, 'HANDOFF_TO_SEPARATELY_AUTHORIZED_ADAPTER');
});
