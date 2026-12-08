const state = (value, fallback = 'unknown') =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

/**
 * Builds a public-safe, read-only platform readiness snapshot.
 * It reports configuration and guardrail posture; it does not probe providers
 * or claim that live integrations have passed end-to-end verification.
 */
export function buildPlatformReadiness({
  engine = {},
  governance = {},
  modelRouter = {},
  visionBrain = {},
  persistence = {},
  generatedAt = new Date().toISOString(),
} = {}) {
  const engineGuarded = engine.executionRequiresExplicitAuthorization === true &&
    engine.authorityExpansion === false;
  const modelConfigured = modelRouter.enabled === true;
  const visionConfigured = visionBrain.configured === true;
  const persistenceRequired = persistence.durablePersistenceRequired === true;
  const persistenceConfigured = persistence.configured === true;
  const persistenceHealthy = persistence.healthy === true;

  const components = {
    engine: {
      status: engineGuarded ? 'guarded' : 'review_required',
      mode: state(engine.mode),
      explicitAuthorizationRequired: engine.executionRequiresExplicitAuthorization === true,
      authorityExpansion: engine.authorityExpansion === true,
    },
    modelRouting: {
      status: modelConfigured ? 'configured' : 'not_configured',
      automaticFallback: modelRouter.automaticFallback === true,
      providerCallsPerformed: false,
    },
    visionBrain: {
      status: visionConfigured ? 'configured' : 'not_configured',
      model: state(visionBrain.model, 'not_configured'),
    },
    persistence: {
      status: persistenceConfigured && persistenceHealthy ? 'configured' : (persistenceRequired ? 'blocked' : (persistenceConfigured ? 'configured_unhealthy' : 'optional')),
      required: persistenceRequired,
      configured: persistenceConfigured,
      healthy: persistenceHealthy,
    },
    governance: {
      status: governance.executionAdapterInstalled === true ? 'adapter_present_review_required' : 'guarded_no_executor',
      executionAdapterInstalled: governance.executionAdapterInstalled === true,
      durableAuditConfigured: governance.durableAuditConfigured === true,
      humanJudgmentRequired: governance.humanJudgmentRequired !== false,
    },
  };

  const blockers = [];
  if (!engineGuarded) blockers.push('engine_guard_contract_not_verified');
  if (!modelConfigured) blockers.push('model_router_not_configured');
  if (!visionConfigured) blockers.push('vision_brain_provider_not_configured');
  if (persistenceRequired && (!persistenceConfigured || !persistenceHealthy)) blockers.push('required_durable_persistence_unavailable');

  return Object.freeze({
    schemaVersion: '1.0.0',
    generatedAt,
    status: blockers.length ? 'degraded' : 'ready',
    productionReadiness: 'not_certified',
    productionReadinessReason: 'Live provider, persistence, deployment, and end-to-end checks are not performed by this read-only snapshot.',
    externalExecutionEnabled: false,
    components,
    blockers,
  });
}
