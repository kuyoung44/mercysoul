import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeOrchestration } from './guard.js';

function request({ authorization = 'Bearer founder-token', body = {} } = {}) {
  return { get: (name) => name.toLowerCase() === 'authorization' ? authorization : undefined, body };
}

test('read-only orchestration remains plan-only with valid admin authentication', () => {
  const previous = process.env.ADMIN_API_TOKEN;
  process.env.ADMIN_API_TOKEN = 'founder-token';
  try {
    assert.deepEqual(authorizeOrchestration(request()), { ok: true, mode: 'plan-only' });
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_TOKEN;
    else process.env.ADMIN_API_TOKEN = previous;
  }
});

test('write request cannot execute from execute=true alone', () => {
  const previous = process.env.ADMIN_API_TOKEN;
  process.env.ADMIN_API_TOKEN = 'founder-token';
  try {
    const result = authorizeOrchestration(request({ body: { execute: true } }), {
      allowWrite: true,
      requiredScope: 'orchestrator.command:deploy vercel',
    });
    assert.equal(result.ok, false);
    assert.equal(result.status, 403);
    assert.equal(result.code, 'FOUNDER_APPROVAL_REQUIRED');
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_TOKEN;
    else process.env.ADMIN_API_TOKEN = previous;
  }
});

test('write request requires an exact scope and attributable approval', () => {
  const previous = process.env.ADMIN_API_TOKEN;
  process.env.ADMIN_API_TOKEN = 'founder-token';
  try {
    const approval = {
      approved: true,
      actor: 'founder',
      approvalId: 'approval-001',
      scope: 'orchestrator.command:deploy vercel',
    };
    const accepted = authorizeOrchestration(request({ body: { approval } }), {
      allowWrite: true,
      requiredScope: approval.scope,
    });
    assert.equal(accepted.ok, true);
    assert.equal(accepted.mode, 'write-approved');
    assert.equal(accepted.approval.scope, approval.scope);

    const rejected = authorizeOrchestration(request({ body: { approval } }), {
      allowWrite: true,
      requiredScope: 'orchestrator.command:deploy render',
    });
    assert.equal(rejected.ok, false);
    assert.equal(rejected.status, 403);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_TOKEN;
    else process.env.ADMIN_API_TOKEN = previous;
  }
});

test('missing admin token fails closed', () => {
  const previous = process.env.ADMIN_API_TOKEN;
  delete process.env.ADMIN_API_TOKEN;
  try {
    const result = authorizeOrchestration(request(), { allowWrite: true, requiredScope: 'orchestrator.command:test' });
    assert.equal(result.ok, false);
    assert.equal(result.status, 503);
  } finally {
    if (previous !== undefined) process.env.ADMIN_API_TOKEN = previous;
  }
});
