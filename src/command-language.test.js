import test from 'node:test';
import assert from 'node:assert/strict';
import { interpretDominionCommand } from './command-language.js';

test('44ms16 + SOULSOFT + FULLDOMINION + JUSTDOIT expands into an ecosystem inspection plan', () => {
  const result = interpretDominionCommand('44ms16 + SOULSOFT + FULLDOMINION + JUSTDOIT');

  assert.deepEqual(result.recognized, ['44ms16', 'SOULSOFT', 'FULLDOMINION', 'JUSTDOIT']);
  assert.equal(result.mode, 'master');
  assert.match(result.routingText, /GitHub repository/i);
  assert.match(result.routingText, /Vercel projects/i);
  assert.match(result.routingText, /Supabase projects/i);
  assert.match(result.routingText, /phone-first/i);
});

test('everyday workload-relief command is recognized with punctuation and spacing variations', () => {
  const result = interpretDominionCommand('mercy, carry this.');
  assert.deepEqual(result.recognized, ['MERCY, CARRY THIS.']);
  assert.equal(result.mode, 'workload-relief');
  assert.match(result.routingText, /Reduce the user's workload/i);
});

test('natural language is preserved when no aliases are present', () => {
  const result = interpretDominionCommand('Check the latest staging deployment');
  assert.deepEqual(result.recognized, []);
  assert.equal(result.routingText, 'Check the latest staging deployment');
});

test('aliases never grant execution or bypass approval', () => {
  const result = interpretDominionCommand('44ms16 + JUSTDOIT');
  assert.equal(result.executionPolicy.aliasGrantsAuthority, false);
  assert.equal(result.executionPolicy.implicitWriteAuthorization, false);
  assert.equal(result.executionPolicy.explicitApprovalStillRequired, true);
  assert.equal(result.executionPolicy.executeFlagRequiredForExecution, true);
});
