import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSupabaseHeaders } from './supabase-headers.js';

test('new Supabase secret keys are sent as apikey and never as Bearer JWTs', () => {
  const headers = buildSupabaseHeaders('sb_secret_example', 'return=minimal');
  assert.equal(headers.apikey, 'sb_secret_example');
  assert.equal(headers.Authorization, undefined);
  assert.equal(headers.Prefer, 'return=minimal');
});

test('legacy service_role JWT keys retain the Authorization header', () => {
  const headers = buildSupabaseHeaders('eyJlegacy-service-role', 'return=representation');
  assert.equal(headers.apikey, 'eyJlegacy-service-role');
  assert.equal(headers.Authorization, 'Bearer eyJlegacy-service-role');
  assert.equal(headers.Prefer, 'return=representation');
});
