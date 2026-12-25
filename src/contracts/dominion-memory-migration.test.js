import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const foundation = readFileSync('supabase/migrations/202612250001_dominion_memory_foundation_v1.sql', 'utf8');
const hardening = readFileSync('supabase/migrations/202612250002_dominion_memory_privilege_hardening_v1.sql', 'utf8');
const auditHardening = readFileSync('supabase/migrations/202612250003_dominion_memory_audit_privilege_hardening_v1.sql', 'utf8');

test('memory foundation creates isolated contract, consent and audit tables', () => {
  for (const table of ['msd_memory_records_v1', 'msd_memory_provider_consents', 'msd_memory_audit']) {
    assert.ok(foundation.includes('create table if not exists public.' + table));
    assert.ok(foundation.includes('alter table public.' + table + ' enable row level security'));
  }
});

test('owner policies bind every memory write and read to auth.uid()', () => {
  assert.match(foundation, /for select to authenticated using/);
  assert.match(foundation, /for insert to authenticated with check/);
  assert.match(foundation, /for update to authenticated using/);
  assert.match(foundation, /with check \(\(select auth\.uid\(\)\) = owner_id\)/);
  assert.match(foundation, /for delete to authenticated using/);
});

test('anonymous access is revoked and audit mutation is rejected', () => {
  assert.equal((foundation.match(/from public, anon/g) || []).length, 3);
  assert.match(foundation, /before update on public\.msd_memory_audit/);
  assert.match(foundation, /before delete on public\.msd_memory_audit/);
  assert.match(foundation, /Memory audit records are append-only/);
});

test('hardening removes inherited authenticated grants before least-privilege grants', () => {
  for (const table of ['msd_memory_records_v1', 'msd_memory_provider_consents', 'msd_memory_audit']) {
    assert.ok(hardening.includes('revoke all on table public.' + table + ' from authenticated'));
  }
  assert.match(hardening, /grant select on table public\.msd_memory_audit to authenticated/);
  assert.doesNotMatch(hardening, /grant (all|insert|update|delete).*msd_memory_audit to authenticated/);
});

test('service role has append-only privileges on audit storage', () => {
  assert.match(auditHardening, /revoke all on table public\.msd_memory_audit from service_role/);
  assert.match(auditHardening, /grant select, insert on table public\.msd_memory_audit to service_role/);
});
