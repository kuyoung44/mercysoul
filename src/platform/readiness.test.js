import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlatformReadiness } from './readiness.js';

const baseline = {
  engine: { mode: 'execution-control-plane', executionRequiresExplicitAuthorization: true, authorityExpansion: false },
  governance: { executionAdapterInstalled: false, durableAuditConfigured: false, humanJudgmentRequired: true },
  modelRouter: { enabled: true, automaticFallback: false },
  visionBrain: { configured: true, model: 'configured-model' },
  persistence: { configured: true, healthy: true, durablePersistenceRequired: true },
};

test('reports configured components without claiming production certification', () => {
  const result = buildPlatformReadiness({ ...baseline, generatedAt: '2026-12-08T00:00:00.000Z' });
  assert.equal(result.status, 'ready');
  assert.equal(result.productionReadiness, 'not_certified');
  assert.equal(result.externalExecutionEnabled, false);
  assert.equal(result.components.governance.status, 'guarded_no_executor');
  assert.deepEqual(result.blockers, []);
});

test('marks missing Vision Brain and model configuration as degraded', () => {
  const result = buildPlatformReadiness({
    ...baseline,
    visionBrain: { configured: false },
    modelRouter: { enabled: false },
  });
  assert.equal(result.status, 'degraded');
  assert.ok(result.blockers.includes('vision_brain_provider_not_configured'));
  assert.ok(result.blockers.includes('model_router_not_configured'));
});

test('blocks readiness when required durable persistence is unavailable', () => {
  const result = buildPlatformReadiness({
    ...baseline,
    persistence: { healthy: false, durablePersistenceRequired: true },
  });
  assert.equal(result.status, 'degraded');
  assert.ok(result.blockers.includes('required_durable_persistence_unavailable'));
  assert.equal(result.components.persistence.status, 'blocked');
});

test('treats unrequired persistence as optional without hiding the limitation', () => {
  const result = buildPlatformReadiness({
    ...baseline,
    persistence: { healthy: false, durablePersistenceRequired: false },
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.components.persistence.status, 'optional');
});
