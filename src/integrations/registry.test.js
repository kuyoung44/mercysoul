import test from 'node:test';
import assert from 'node:assert/strict';
import { integrationRegistryStatus, listIntegrationRegistry } from './registry.js';

test('registry lists the six approved providers in read-only mode', () => {
  const items = listIntegrationRegistry();
  assert.deepEqual(items.map((item) => item.id), [
    'notion', 'dropbox', 'google_calendar', 'linear', 'atlassian', 'miro',
  ]);
  assert.ok(items.every((item) => item.permissionMode === 'read_only'));
  assert.ok(items.every((item) => item.status === 'not_connected'));
  assert.ok(items.every((item) => item.writeEnabled === false));
});

test('registry status does not claim live connections or execution', () => {
  const status = integrationRegistryStatus();
  assert.equal(status.mode, 'catalog_only');
  assert.equal(status.totals.registered, 6);
  assert.equal(status.totals.connected, 0);
  assert.equal(status.totals.verified, 0);
  assert.equal(status.executionEnabled, false);
});
