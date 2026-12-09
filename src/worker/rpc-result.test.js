import test from 'node:test';
import assert from 'node:assert/strict';
import { unwrapRpcResult } from './rpc-result.js';

test('accepts successful void RPC responses with null data', () => {
  assert.equal(unwrapRpcResult('mercysoul_heartbeat', { data: null, error: null }), null);
});

test('returns data for RPCs that produce rows', () => {
  const rows = [{ id: 'audit-1', stage: 'queued' }];
  assert.deepEqual(unwrapRpcResult('mercysoul_claim_audit_batch', { data: rows, error: null }), rows);
});

test('throws a sanitized error code for failed RPCs', () => {
  assert.throws(
    () => unwrapRpcResult('mercysoul_claim_audit_batch', {
      data: null,
      error: { code: '42501', message: 'sensitive database detail' },
    }),
    (error) => error.message === 'mercysoul_claim_audit_batch failed (42501)'
      && !error.message.includes('sensitive database detail'),
  );
});

test('rejects invalid RPC result envelopes', () => {
  assert.throws(() => unwrapRpcResult('worker', null), TypeError);
});
