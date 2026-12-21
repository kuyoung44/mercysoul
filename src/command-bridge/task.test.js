import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTaskBrief, parseCommand, redactSecrets, validateTaskBrief } from './task.js';

test('accepts MercySoul command grammar and produces an isolated branch', () => {
  const task = buildTaskBrief({ command: '44ms16 — BUILD a customer-support chatbot', repository: 'kuyoung44/mercysoul' });
  assert.equal(task.status, 'planned');
  assert.match(task.branch, /^ai\/command-/);
  assert.equal(task.approvalState, 'pending_owner_approval');
  assert.equal(validateTaskBrief(task).valid, true);
});

test('rejects malformed requests and invalid repositories', () => {
  assert.throws(() => parseCommand('   '), /required/);
  assert.throws(() => parseCommand('44ms16'), /after 44ms16/);
  assert.throws(() => buildTaskBrief({ command: 'Build a feature', repository: 'not-a-repository' }), /owner\/repository/);
});

test('holds destructive and production requests without authorizing writes', () => {
  const task = buildTaskBrief({ command: '44ms16 delete production database', repository: 'kuyoung44/mercysoul' });
  assert.equal(task.status, 'held');
  assert.equal(task.approvalState, 'held');
  assert.match(task.risks[0], /Potentially destructive/);
});

test('redacts common credential formats before task persistence', () => {
  // Build the fake credential at runtime so repository secret scanners do not
  // mistake this redaction test fixture for a committed credential.
  const fakeToken = ['ghp', 'abcdefghijklmnopqrstuvwxyz123456'].join('_');
  const value = redactSecrets(`token=${fakeToken} and Bearer abcdefghijklmnopqrstuvwxyz`);
  assert.doesNotMatch(value, new RegExp(fakeToken));
  assert.doesNotMatch(value, /Bearer abcdefghijklmnopqrstuvwxyz/);
  assert.match(value, /\[REDACTED\]/);
});

test('validator rejects branches outside ai namespace', () => {
  const task = buildTaskBrief({ command: 'Build a small feature', repository: 'kuyoung44/mercysoul' });
  task.branch = 'main';
  assert.equal(validateTaskBrief(task).valid, false);
});

test('redacts email addresses and phone numbers from task content', () => {
  const value = redactSecrets('Contact mercy@example.com or +234 801 234 5678');
  assert.doesNotMatch(value, /mercy@example\.com/);
  assert.doesNotMatch(value, /\+234 801 234 5678/);
});
