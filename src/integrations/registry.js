const PROVIDERS = [
  { id: 'notion', name: 'Notion', category: 'knowledge', permissionMode: 'read_only', status: 'not_connected', capabilities: ['pages.read', 'databases.read'] },
  { id: 'dropbox', name: 'Dropbox', category: 'files', permissionMode: 'read_only', status: 'not_connected', capabilities: ['files.metadata.read', 'files.content.read'] },
  { id: 'google_calendar', name: 'Google Calendar', category: 'calendar', permissionMode: 'read_only', status: 'not_connected', capabilities: ['events.read'] },
  { id: 'linear', name: 'Linear', category: 'development', permissionMode: 'read_only', status: 'not_connected', capabilities: ['issues.read', 'projects.read'] },
  { id: 'atlassian', name: 'Atlassian', category: 'engineering', permissionMode: 'read_only', status: 'not_connected', capabilities: ['projects.read', 'issues.read'] },
  { id: 'miro', name: 'Miro', category: 'visual_planning', permissionMode: 'read_only', status: 'not_connected', capabilities: ['boards.read'] },
];

export function listIntegrationRegistry() {
  return PROVIDERS.map((provider) => ({
    ...provider,
    lastSyncAt: null,
    lastError: null,
    verifiedAt: null,
    writeEnabled: false,
  }));
}

export function integrationRegistryStatus() {
  const integrations = listIntegrationRegistry();
  return {
    ok: true,
    registryVersion: '1.0.0',
    mode: 'catalog_only',
    integrations,
    totals: {
      registered: integrations.length,
      connected: integrations.filter((item) => item.status === 'connected').length,
      verified: integrations.filter((item) => item.status === 'verified').length,
      writeEnabled: integrations.filter((item) => item.writeEnabled).length,
    },
    executionEnabled: false,
    note: 'Provider records are catalog entries only. No external credentials or live connections are configured.',
  };
}
