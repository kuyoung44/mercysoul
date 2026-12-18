import test from 'node:test';
import assert from 'node:assert/strict';

const keys = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

test.after(() => {
  for (const key of keys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
  globalThis.fetch = originalFetch;
});

test('Command Centre read model is read-only, summarizes approvals, and redacts sensitive evidence fields', async () => {
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only-secret';
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), method: options.method });
    if (String(url).includes('/mercysoul_events?')) {
      return { ok: true, status: 200, json: async () => [{
        id: 'event-1',
        event_type: 'test_event',
        request_id: 'request-1',
        payload: { decision: 'review', email: 'private@example.test', api_key: 'do-not-show', note: 'contact private@example.test, Bearer supersecret, phone 08012345678' },
        created_at: '2026-12-18T10:00:00.000Z'
      }] };
    }
    if (String(url).includes('/mercysoul_governance_decisions?')) {
      return { ok: true, status: 200, json: async () => [{
        id: 'decision-1',
        request_id: 'request-2',
        actor: 'founder',
        action: 'production.deploy',
        scope: 'website',
        reason: 'Requires explicit review',
        risk_level: 'HIGH',
        policy_key: 'founder-approval',
        policy_version: '1.0',
        execution_status: 'not_started',
        created_at: '2026-12-18T11:00:00.000Z'
      }] };
    }
    return { ok: true, status: 200, json: async () => [] };
  };
  const { readCommandCentreSnapshot } = await import('./command-centre-read-model.js?test=' + Math.random().toString(36).slice(2));
  const result = await readCommandCentreSnapshot({ persistenceStatus: { durableWriteVerified: true } });
  assert.equal(result.access, 'read_only');
  assert.equal(result.overview.assets, 5);
  assert.equal(result.overview.pendingApprovals, 1);
  assert.equal(result.approvals[0].action, 'production.deploy');
  assert.equal(result.evidence[0].payload.email, '[redacted]');
  assert.equal(result.evidence[0].payload.api_key, '[redacted]');
  assert.equal(result.evidence[0].payload.note, 'contact [redacted email], Bearer [redacted], phone [redacted number]');
  assert.ok(calls.every((call) => call.method === 'GET'));
});
