import test from 'node:test';
import assert from 'node:assert/strict';
import { getEngineeringGateRegister, deriveGateStatus, validateEngineeringGateRegister } from './engineering-gate-register.js';

test('engineering gate register derives honest statuses from criterion evidence', () => {
  const register = getEngineeringGateRegister();
  assert.equal(register.gates.length, 8);
  assert.equal(register.gates.find((gate) => gate.id === 'G1').status, 'BLOCKED');
  assert.equal(register.gates.find((gate) => gate.id === 'G4').status, 'BLOCKED');
  assert.equal(register.gates.find((gate) => gate.id === 'G7').status, 'BLOCKED');
  assert.equal(register.gates.find((gate) => gate.id === 'G8').status, 'BLOCKED');
  assert.equal(register.summary.releaseAuthorized, false);
  assert.equal(validateEngineeringGateRegister(register).valid, true);
});

test('a gate cannot pass without every criterion verified and evidenced', () => {
  const gate = { id: 'G-test', ownerAssignee: 'Engineer A', criteria: [
    { id: 'C1', state: 'VERIFIED', evidence: ['https://example.test/evidence'] },
    { id: 'C2', state: 'PENDING', evidence: [] }
  ] };
  assert.equal(deriveGateStatus(gate), 'IN_PROGRESS');
  assert.equal(validateEngineeringGateRegister({ gates: [{ ...gate, status: 'PASSED' }] }).valid, false);
});

test('verified criteria require at least one evidence reference', () => {
  const invalid = { gates: [{ id: 'G-test', status: 'IN_PROGRESS', ownerAssignee: null, criteria: [{ id: 'C1', state: 'VERIFIED', evidence: [] }] }] };
  assert.equal(validateEngineeringGateRegister(invalid).valid, false);
});
