import test from 'node:test';
import assert from 'node:assert/strict';
import { assertAuditPersisted } from './audit-gate.js';

test('permits execution only when the audit write is confirmed persisted', () => {
  assert.equal(assertAuditPersisted({ persisted: true }), true);
});

test('blocks execution when audit persistence is missing or unsuccessful', () => {
  assert.throws(() => assertAuditPersisted({ persisted: false }), /Durable audit persistence is required/);
  assert.throws(() => assertAuditPersisted(null), /Durable audit persistence is required/);
  assert.throws(() => assertAuditPersisted({ error: 'offline' }), /Durable audit persistence is required/);
});
