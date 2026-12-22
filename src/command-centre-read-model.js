import { getEngineeringGateRegister } from './engineering-gate-register.js';
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const ASSETS = [
  {
    id: 'mercysoul-os-repository',
    name: 'MercySoul OS source repository',
    category: 'software',
    status: 'source_recorded',
    location: 'https://github.com/kuyoung44/mercysoul',
    ownershipBasis: 'Repository contains a proprietary copyright notice naming MercySoul Dominion and Anuoluwapo Adeoye; contributor and third-party rights still require asset-level review.',
    evidence: 'https://github.com/kuyoung44/mercysoul/blob/main/LICENSE'
  },
  {
    id: 'mercysoul-website',
    name: 'MercySoul Dominion website',
    category: 'web_property',
    status: 'deployment_unverified',
    location: 'https://mercysoul.vercel.app',
    ownershipBasis: 'Project URL recorded in the institutional project profile; domain/account control has not been independently re-verified in this read model.',
    evidence: 'https://github.com/kuyoung44/mercysoul'
  },
  {
    id: 'paid-services-page',
    name: 'Paid services landing page',
    category: 'commercial_asset',
    status: 'preview_pending',
    location: 'https://github.com/kuyoung44/mercysoul/tree/feat/paid-services-landing-preview/public',
    ownershipBasis: 'Source is held in a separate unmerged branch; live preview is not confirmed.',
    evidence: 'https://github.com/kuyoung44/mercysoul/pull/145'
  },
  {
    id: 'command-centre-blueprint',
    name: 'Sovereignty 02 Command Centre blueprint',
    category: 'governance_document',
    status: 'draft',
    location: 'https://github.com/kuyoung44/mercysoul/blob/governance/sovereignty-02-command-centre/docs/SOVEREIGNTY_02_COMMAND_CENTRE.md',
    ownershipBasis: 'Version-controlled project document; not an adopted legal instrument or deployed application.',
    evidence: 'https://github.com/kuyoung44/mercysoul/pull/143'
  },
  {
    id: 'mercy-vision-brain',
    name: 'MercySoul Vision Brain',
    category: 'software_initiative',
    status: 'development',
    location: 'https://github.com/kuyoung44/mercysoul',
    ownershipBasis: 'Named project initiative; separate component ownership and release status require asset-level verification.',
    evidence: 'https://github.com/kuyoung44/mercysoul'
  }
];

function sanitize(value, depth = 0) {
  if (depth > 4) return '[depth limited]';
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => sanitize(item, depth + 1));
  if (value && typeof value === 'object') {
    const output = {};
    for (const [key, item] of Object.entries(value).slice(0, 40)) {
      if (/(secret|token|password|authorization|api.?key|email|phone|address|credential|cookie)/i.test(key)) {
        output[key] = '[redacted]';
      } else {
        output[key] = sanitize(item, depth + 1);
      }
    }
    return output;
  }
  if (typeof value === 'string') return value.slice(0, 500).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted email]').replace(/\bBearer\s+[A-Za-z0-9._~+/-]+/gi, 'Bearer [redacted]').replace(/\b(?:sk|sb_secret|sb_publishable|ghp|github_pat)_[A-Za-z0-9_-]{8,}\b/g, '[redacted credential]').replace(/\b\d{8,}\b/g, '[redacted number]');
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return value;
  return String(value).slice(0, 200);
}

async function readTable(table, query) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return { available: false, rows: [], reason: 'not_configured' };
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${query}`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) return { available: false, rows: [], reason: `http_${response.status}` };
    const rows = await response.json();
    return { available: Array.isArray(rows), rows: Array.isArray(rows) ? rows : [], reason: null };
  } catch (error) {
    return { available: false, rows: [], reason: error?.name === 'TimeoutError' ? 'timeout' : 'network_error' };
  }
}

export async function readCommandCentreSnapshot({ persistenceStatus } = {}) {
  const [events, governanceEvents, frameworkEvents, decisions] = await Promise.all([
    readTable('mercysoul_events', 'select=id,event_type,request_id,payload,created_at&order=created_at.desc&limit=30'),
    readTable('mercysoul_governance_audit_events', 'select=id,request_id,event_type,actor,payload,created_at&order=created_at.desc&limit=30'),
    readTable('framework_audit_events', 'select=id,event_id,occurred_at,event_type,actor,request_path,payload,source_version,created_at&order=created_at.desc&limit=30'),
    readTable('mercysoul_governance_decisions', 'select=id,request_id,actor,action,scope,reason,risk_level,policy_key,policy_version,execution_status,created_at&requires_approval=eq.true&execution_status=eq.not_started&order=created_at.asc&limit=100')
  ]);

  const evidence = [
    ...events.rows.map((row) => ({ id: row.id, at: row.created_at, type: sanitize(row.event_type), reference: sanitize(row.request_id), actor: 'system', payload: sanitize(row.payload), source: 'mercysoul_events' })),
    ...governanceEvents.rows.map((row) => ({ id: row.id, at: row.created_at, type: row.event_type, reference: sanitize(row.request_id), actor: sanitize(row.actor || 'unknown'), payload: sanitize(row.payload), source: 'governance_audit' })),
    ...frameworkEvents.rows.map((row) => ({ id: row.id, at: row.occurred_at || row.created_at, type: row.event_type, reference: sanitize(row.event_id), actor: sanitize(row.actor), payload: sanitize(row.payload), source: 'framework_audit' }))
  ].sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))).slice(0, 60);

  const evidenceAvailable = events.available || governanceEvents.available || frameworkEvents.available;
  const approvalsAvailable = decisions.available;
  return {
    generatedAt: new Date().toISOString(),
    access: 'read_only',
    persistence: persistenceStatus || { healthState: 'unknown', durableWriteVerified: false },
    overview: {
      assets: ASSETS.length,
      evidenceEntries: evidence.length,
      pendingApprovals: decisions.rows.length,
      evidenceAvailable,
      approvalsAvailable
    },
    assets: ASSETS,
    engineeringGates: getEngineeringGateRegister(),
    evidence,
    approvals: decisions.rows.map((row) => ({
      id: sanitize(row.id),
      requestId: sanitize(row.request_id),
      actor: sanitize(row.actor),
      action: sanitize(row.action),
      scope: sanitize(row.scope),
      reason: sanitize(row.reason),
      riskLevel: sanitize(row.risk_level),
      policy: sanitize(row.policy_key),
      policyVersion: sanitize(row.policy_version),
      createdAt: row.created_at,
      executionStatus: row.execution_status
    })),
    sources: {
      events: events.available,
      governanceAudit: governanceEvents.available,
      frameworkAudit: frameworkEvents.available,
      approvals: decisions.available
    }
  };
}
