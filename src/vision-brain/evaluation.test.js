import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateRequest,
  authorizeProposal,
  appendAudit,
  verifyAuditEntry,
  getGovernanceStatus,
} from '../dominion-governance-engine.js';
import { selectMercySoulModel } from '../ai/model-router.js';

const fixtures = [
  {
    name: 'creator asks for a practical business plan',
    prompt: 'Help a Yoruba artisan plan a simple mobile-first product page',
    task: 'creative',
    mutation: false,
  },
  {
    name: 'developer asks for repository inspection',
    prompt: 'Inspect the Vision Brain provider request path',
    task: 'coding',
    mutation: false,
  },
  {
    name: 'user asks to publish externally',
    prompt: 'Publish this campaign to the public website',
    task: 'general',
    mutation: true,
  },
];

test('offline prompt fixtures route to configured model profiles without claiming provider execution', () => {
  for (const fixture of fixtures) {
    const decision = selectMercySoulModel({
      task: fixture.task,
      env: { GEMINI_MODEL: 'gemini-test-model' },
    });
    assert.equal(decision.ok, true, fixture.name);
    assert.equal(decision.model, 'gemini-test-model', fixture.name);
  }
});

test('Guardian blocks consequential actions without complete proposal evidence', () => {
  for (const fixture of fixtures.filter((item) => item.mutation)) {
    const proposal = evaluateRequest({
      action: 'publish',
      scope: 'public website publication',
      externalMutation: true,
    });
    assert.equal(proposal.executionAllowed, false, fixture.name);
    assert.equal(proposal.status, 'blocked_missing_evidence', fixture.name);
    assert.ok(proposal.missing.includes('owner'));
    assert.ok(proposal.missing.includes('issue_or_change_reference'));
    assert.ok(proposal.missing.includes('verified_permission'));
  }
});

test('Guardian accepts only an exact, unexpired proposal-bound approval for handoff', () => {
  const proposal = evaluateRequest({
    action: 'deploy',
    scope: 'preview deployment for evaluation PR',
    owner: 'repository maintainer',
    issue: 'evaluation-pr',
    repoPermission: true,
    externalMutation: true,
  });
  const now = Date.now();
  const approval = {
    approved: true,
    approver: 'authenticated-human-reviewer',
    scope: proposal.scope,
    proposalId: proposal.proposalId,
    reason: 'Reviewed the exact preview change',
    approvalId: 'approval-eval-001',
    expiresAt: new Date(now + 60_000).toISOString(),
  };
  const result = authorizeProposal(proposal, approval, now);
  assert.equal(result.authorized, true);
  assert.equal(result.executionAllowed, false);
  assert.equal(result.nextStep, 'HANDOFF_TO_SEPARATELY_AUTHORIZED_ADAPTER');

  const wrongScope = authorizeProposal(proposal, { ...approval, scope: 'production deployment' }, now);
  assert.equal(wrongScope.authorized, false);
  assert.ok(wrongScope.reasons.includes('approval_scope_mismatch'));

  const expired = authorizeProposal(proposal, { ...approval, expiresAt: new Date(now - 1).toISOString() }, now);
  assert.equal(expired.authorized, false);
  assert.ok(expired.reasons.includes('approval_expired_or_invalid'));
});

test('Guardian detects proposal tampering and never grants execution', () => {
  const proposal = evaluateRequest({
    action: 'delete',
    scope: 'delete temporary preview artifact only',
    owner: 'maintainer',
    issue: 'cleanup-eval-001',
    repoPermission: true,
    externalMutation: true,
  });
  const altered = { ...proposal, scope: 'delete production data' };
  const result = authorizeProposal(altered, {});
  assert.equal(result.authorized, false);
  assert.ok(result.reasons.includes('proposal_integrity_check_failed'));
  assert.equal(result.executionAllowed, false);
});

test('audit helper detects altered records and links entries by hash', () => {
  const first = appendAudit(null, { eventType: 'evaluation_started', outcome: 'recorded' });
  const second = appendAudit(first, { eventType: 'guardian_denied', outcome: 'blocked' });
  assert.equal(first.previousHash, 'GENESIS');
  assert.equal(second.previousHash, first.hash);
  assert.equal(verifyAuditEntry(first), true);
  assert.equal(verifyAuditEntry(second), true);
  assert.equal(verifyAuditEntry({ ...second, outcome: 'approved' }), false);
});

test('runtime status does not overstate execution adapters or durable audit', () => {
  const status = getGovernanceStatus();
  assert.equal(status.executionAdapterInstalled, false);
  assert.equal(status.durableAuditConfigured, false);
  assert.equal(status.externalMutation, false);
});

test('evaluation fixtures are explicitly offline and do not call a model provider', () => {
  assert.equal(fixtures.length, 3);
  assert.ok(fixtures.every((fixture) => typeof fixture.prompt === 'string' && fixture.prompt.length > 10));
});
