import assert from 'node:assert/strict';
import { engineStatus, ENGINE_LIFECYCLE } from '../src/engine/kernel.js';

const expectedLifecycle = [
  'STOP',
  'VERIFY',
  'AUTHORIZE',
  'EXECUTE',
  'VERIFY_RESULT',
  'AUDIT',
];

const status = engineStatus();

assert.deepEqual(
  ENGINE_LIFECYCLE,
  expectedLifecycle,
  'Engine lifecycle must preserve the exact ordered control sequence',
);
assert.equal(status.mode, 'execution-control-plane');
assert.equal(status.aiIsComponent, true, 'AI must remain a component, not the authority');
assert.equal(status.authorityExpansion, false, 'The Engine must not expand authority');
assert.equal(
  status.executionRequiresExplicitAuthorization,
  true,
  'Consequential execution must require explicit authorization',
);

console.log('Engine contract verified: ordered lifecycle, bounded authority, explicit authorization.');
