import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertWealthBaseActor,
  assertWealthBaseScope,
  redactWealthBaseSecrets,
  createWealthBaseAuditLog,
  createSecureApproval,
  acknowledgeSecureApproval
} from './wealthbase-security.js';

const owner = { id: 'founder-1', role: 'owner' };

test('rejects missing actors, invalid roles and invalid scopes', () => {
  assert.throws(() => assertWealthBaseActor(null), /ACTOR_REQUIRED/);
  assert.throws(() => assertWealthBaseActor({ id: 'x', role: 'guest' }), /ROLE_INVALID/);
  assert.throws(() => assertWealthBaseActor({ id: 'x', role: 'read_only' }), /FORBIDDEN/);
  assert.throws(() => assertWealthBaseScope('combined'), /SCOPE_INVALID/);
});

test('redacts secret-like fields recursively', () => {
  const safe = redactWealthBaseSecrets({ name: 'Test', apiKey: 'secret', nested: { accountNumber: '123', amount: 10 } });
  assert.equal(safe.apiKey, '[REDACTED]');
  assert.equal(safe.nested.accountNumber, '[REDACTED]');
  assert.equal(safe.nested.amount, 10);
});

test('audit chain verifies and records redacted details', () => {
  const log = createWealthBaseAuditLog();
  log.append({ actor: owner, event: 'income_recorded', scope: 'personal', details: { amount: 200, password: 'never-store' } });
  log.append({ actor: owner, event: 'expense_recorded', scope: 'business', details: { amount: 50 } });
  assert.equal(log.verify(), true);
  assert.equal(log.list()[0].details.password, '[REDACTED]');
  assert.equal(log.list()[1].previousHash, log.list()[0].hash);
});

test('approval requires owner, valid action, bounded expiry and matching actor', () => {
  const request = createSecureApproval({ actor: owner, action: 'transfer_funds', description: 'Review transfer', scope: 'personal', amount: 2500 });
  assert.equal(request.status, 'pending_approval');
  assert.equal(acknowledgeSecureApproval(request, { actor: owner }).status, 'pending_approval');
  assert.throws(() => acknowledgeSecureApproval(request, { actor: { id: 'other', role: 'owner' }, confirm: true }), /ACTOR_MISMATCH/);
  assert.equal(acknowledgeSecureApproval(request, { actor: owner, confirm: true }).execution, 'NOT_PERFORMED');
});

test('expired approvals cannot be acknowledged', () => {
  const request = createSecureApproval({ actor: owner, action: 'purchase', description: 'Review purchase', scope: 'business' });
  assert.equal(acknowledgeSecureApproval(request, { actor: owner, confirm: true, now: request.expiresAt + 1 }).status, 'expired');
});

test('read-only actors cannot create approvals or audit events', () => {
  const reader = { id: 'reader-1', role: 'read_only' };
  assert.throws(() => createSecureApproval({ actor: reader, action: 'purchase', description: 'x', scope: 'business' }), /FORBIDDEN/);
  assert.throws(() => createWealthBaseAuditLog().append({ actor: reader, event: 'read', scope: 'personal' }), /FORBIDDEN/);
});
