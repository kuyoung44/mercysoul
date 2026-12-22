import test from 'node:test';
import assert from 'node:assert/strict';

const ENV_KEYS = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'REQUIRE_DURABLE_PERSISTENCE', 'SUPABASE_EVENTS_TABLE', 'SUPABASE_HEALTH_PROBE_TABLE', 'SUPABASE_HEALTH_PROBE_CACHE_MS'];
const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

function setEnv({ required = 'true' } = {}) {
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only-service-role-secret';
  process.env.REQUIRE_DURABLE_PERSISTENCE = required;
  process.env.SUPABASE_HEALTH_PROBE_CACHE_MS = '5000';
}

async function freshModule() {
  return import('./supabase.js?test=' + Math.random().toString(36).slice(2));
}

test.after(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  globalThis.fetch = originalFetch;
});

test('required durable persistence is unhealthy when credentials are absent', async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.REQUIRE_DURABLE_PERSISTENCE = 'true';
  const supabase = await freshModule();
  const status = await supabase.verifyDurablePersistence();
  assert.equal(status.configured, false);
  assert.equal(status.durableWriteVerified, false);
  assert.equal(status.healthy, false);
  assert.equal(status.errorCode, 'not_configured');
});

test('health is verified only after a successful write and read-back of the same probe id', async () => {
  setEnv();
  let probeId = '';
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), method: options.method });
    if (options.method === 'POST') {
      const body = JSON.parse(options.body);
      probeId = body.probe_id;
      return { ok: true, status: 201 };
    }
    return { ok: true, status: 200, json: async () => [{ probe_key: 'mercysoul-os-api', probe_id: probeId }] };
  };
  const supabase = await freshModule();
  const status = await supabase.verifyDurablePersistence({ force: true });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[1].method, 'GET');
  assert.equal(status.reachable, true);
  assert.equal(status.durableWriteVerified, true);
  assert.equal(status.healthy, true);
  assert.equal(status.healthState, 'verified');
});

test('database write failure is not reported as durable health', async () => {
  setEnv();
  globalThis.fetch = async () => ({ ok: false, status: 503 });
  const supabase = await freshModule();
  const status = await supabase.verifyDurablePersistence({ force: true });
  assert.equal(status.reachable, true);
  assert.equal(status.durableWriteVerified, false);
  assert.equal(status.healthy, false);
  assert.equal(status.errorCode, 'write_http_503');
});

test('read-after-write mismatch is not reported as durable health', async () => {
  setEnv();
  globalThis.fetch = async (_url, options) => {
    if (options.method === 'POST') return { ok: true, status: 201 };
    return { ok: true, status: 200, json: async () => [] };
  };
  const supabase = await freshModule();
  const status = await supabase.verifyDurablePersistence({ force: true });
  assert.equal(status.reachable, true);
  assert.equal(status.durableWriteVerified, false);
  assert.equal(status.healthy, false);
  assert.equal(status.errorCode, 'read_after_write_mismatch');
});

test('event persistence targets the provisioned event table and reports success only on HTTP success', async () => {
  setEnv();
  let requestUrl = '';
  let requestBody = null;
  globalThis.fetch = async (url, options) => {
    requestUrl = String(url);
    requestBody = JSON.parse(options.body);
    return { ok: true, status: 201 };
  };
  const supabase = await freshModule();
  const result = await supabase.persistEvent({ eventType: 'test_event', requestId: 'test-request', payload: { safe: true } });
  assert.match(requestUrl, /mercysoul_events/);
  assert.equal(requestBody.event_type, 'test_event');
  assert.equal(requestBody.request_id, 'test-request');
  assert.equal(result.persisted, true);
});
