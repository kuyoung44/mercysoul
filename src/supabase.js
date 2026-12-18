import { randomUUID } from 'node:crypto';

const SUPABASE_URL = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const REQUIRE_DURABLE_PERSISTENCE = String(process.env.REQUIRE_DURABLE_PERSISTENCE || 'false').toLowerCase() === 'true';
const EVENTS_TABLE = process.env.SUPABASE_EVENTS_TABLE || 'mercysoul_events';
const HEALTH_PROBE_TABLE = process.env.SUPABASE_HEALTH_PROBE_TABLE || 'mercysoul_health_probes';
const HEALTH_PROBE_KEY = 'mercysoul-os-api';
const HEALTH_PROBE_TIMEOUT_MS = 4000;
const HEALTH_PROBE_CACHE_MS = Math.max(5000, Number(process.env.SUPABASE_HEALTH_PROBE_CACHE_MS || 30000));
let lastHealthProbe = null;
let probeInFlight = null;
const AI_FRAUD_TABLE = process.env.SUPABASE_AI_FRAUD_TABLE || 'mercysoul_ai_fraud_reviews';

export function supabaseStatus() {
  const configured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
  const durableWriteVerified = Boolean(lastHealthProbe?.durableWriteVerified);
  const healthy = REQUIRE_DURABLE_PERSISTENCE ? durableWriteVerified : true;
  return {
    provider: 'supabase',
    configured,
    durablePersistenceRequired: REQUIRE_DURABLE_PERSISTENCE,
    eventsTable: EVENTS_TABLE,
    healthProbeTable: HEALTH_PROBE_TABLE,
    reachable: Boolean(lastHealthProbe?.reachable),
    durableWriteVerified,
    healthState: !configured ? 'not_configured' : durableWriteVerified ? 'verified' : lastHealthProbe?.reachable ? 'write_unverified' : 'unverified',
    lastVerifiedAt: lastHealthProbe?.verifiedAt || null,
    latencyMs: lastHealthProbe?.latencyMs ?? null,
    errorCode: lastHealthProbe?.errorCode || null,
    healthy
  };
}

export async function verifyDurablePersistence({ force = false } = {}) {
  const configured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
  if (!configured) {
    lastHealthProbe = {
      reachable: false,
      durableWriteVerified: false,
      verifiedAt: null,
      latencyMs: null,
      errorCode: 'not_configured'
    };
    return supabaseStatus();
  }

  const now = Date.now();
  if (!force && lastHealthProbe && now - lastHealthProbe.checkedAtMs < HEALTH_PROBE_CACHE_MS) {
    return supabaseStatus();
  }
  if (probeInFlight) return probeInFlight;

  probeInFlight = (async () => {
    const startedAt = Date.now();
    const probeId = randomUUID();
    const checkedAt = new Date(startedAt).toISOString();
    const base = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(HEALTH_PROBE_TABLE)}`;
    try {
      const writeResponse = await fetch(`${base}?on_conflict=probe_key`, {
        method: 'POST',
        headers: headers('resolution=merge-duplicates,return=minimal'),
        body: JSON.stringify({
          probe_key: HEALTH_PROBE_KEY,
          probe_id: probeId,
          checked_at: checkedAt,
          app_release: String(process.env.VERCEL_GIT_COMMIT_SHA || process.env.SERVER_RELEASE || 'unknown').slice(0, 80)
        }),
        signal: AbortSignal.timeout(HEALTH_PROBE_TIMEOUT_MS)
      });
      if (!writeResponse.ok) {
        lastHealthProbe = { checkedAtMs: Date.now(), reachable: true, durableWriteVerified: false, verifiedAt: null, latencyMs: Date.now() - startedAt, errorCode: `write_http_${writeResponse.status}` };
        return supabaseStatus();
      }

      const readResponse = await fetch(`${base}?select=probe_key,probe_id,checked_at&probe_key=eq.${encodeURIComponent(HEALTH_PROBE_KEY)}&limit=1`, {
        method: 'GET',
        headers: headers('return=representation'),
        signal: AbortSignal.timeout(HEALTH_PROBE_TIMEOUT_MS)
      });
      if (!readResponse.ok) {
        lastHealthProbe = { checkedAtMs: Date.now(), reachable: true, durableWriteVerified: false, verifiedAt: null, latencyMs: Date.now() - startedAt, errorCode: `read_http_${readResponse.status}` };
        return supabaseStatus();
      }
      const rows = await readResponse.json();
      const verified = Array.isArray(rows) && rows.some((row) => row.probe_key === HEALTH_PROBE_KEY && row.probe_id === probeId);
      lastHealthProbe = {
        checkedAtMs: Date.now(),
        reachable: true,
        durableWriteVerified: verified,
        verifiedAt: verified ? new Date().toISOString() : null,
        latencyMs: Date.now() - startedAt,
        errorCode: verified ? null : 'read_after_write_mismatch'
      };
      return supabaseStatus();
    } catch (error) {
      lastHealthProbe = {
        checkedAtMs: Date.now(),
        reachable: false,
        durableWriteVerified: false,
        verifiedAt: null,
        latencyMs: Date.now() - startedAt,
        errorCode: error?.name === 'TimeoutError' ? 'timeout' : 'network_error'
      };
      return supabaseStatus();
    } finally {
      probeInFlight = null;
    }
  })();

  return probeInFlight;
}

function headers(prefer = 'return=minimal') {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: prefer
  };
}

export async function persistAiFraudReview(review) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reason: 'not-configured' };
  }
  const url = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(AI_FRAUD_TABLE)}?on_conflict=review_id`;
  const response = await fetch(url, {
    method: 'POST',
    headers: headers('resolution=merge-duplicates,return=minimal'),
    body: JSON.stringify({
      review_id: review.reviewId,
      account_id: review.accountId || null,
      status: review.status,
      decision: review.decision,
      evidence: review.evidence || {},
      created_at: review.createdAt,
      reviewed_at: review.reviewedAt || null,
      reviewed_by: review.reviewedBy || null,
      blocked_at: review.blockedAt || null
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase AI-fraud persistence failed');
    throw new Error(`Supabase AI-fraud persistence failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return { persisted: true };
}

export async function updateAiFraudDecision(reviewId, decision) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reason: 'not-configured' };
  }
  const url = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(AI_FRAUD_TABLE)}?review_id=eq.${encodeURIComponent(reviewId)}`;
  const response = await fetch(url, { method: 'PATCH', headers: headers('return=minimal'), body: JSON.stringify(decision) });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase AI-fraud decision update failed');
    throw new Error(`Supabase AI-fraud decision update failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return { persisted: true };
}

export async function loadAiFraudState() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reviews: [] };
  }
  const url = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(AI_FRAUD_TABLE)}?decision=in.%28pending%2Cconfirmed%29&select=review_id,account_id,status,decision,evidence,created_at,reviewed_at,reviewed_by,blocked_at&order=created_at.asc&limit=5000`;
  const response = await fetch(url, { method: 'GET', headers: headers('return=representation') });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase AI-fraud state load failed');
    throw new Error(`Supabase AI-fraud state load failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return { persisted: true, reviews: await response.json() };
}

export async function persistEvent(event) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reason: 'not-configured' };
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(EVENTS_TABLE)}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      event_type: String(event?.eventType || 'system'),
      request_id: event?.requestId || null,
      payload: event?.payload || {},
      created_at: new Date().toISOString()
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase request failed');
    throw new Error(`Supabase persistence failed (${response.status}): ${detail.slice(0, 300)}`);
  }

  return { persisted: true };
}

export function persistEventBestEffort(event) {
  return persistEvent(event).catch((error) => {
    console.error('[Supabase] persistence error:', error.message);
    return { persisted: false, error: error.message };
  });
}

const CONTENT_SUSPENSION_TABLE = process.env.SUPABASE_CONTENT_SUSPENSION_TABLE || 'mercysoul_content_suspensions';

export async function persistContentSuspension(review) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reason: 'not-configured' };
  }
  const url = SUPABASE_URL + '/rest/v1/' + encodeURIComponent(CONTENT_SUSPENSION_TABLE) + '?on_conflict=review_id';
  const response = await fetch(url, {
    method: 'POST',
    headers: headers('resolution=merge-duplicates,return=minimal'),
    body: JSON.stringify({
      review_id: review.reviewId,
      fingerprint: review.fingerprint,
      account_id: review.accountId || null,
      status: review.status,
      decision: review.decision,
      evidence: review.evidence || {},
      created_at: review.createdAt,
      reviewed_at: review.reviewedAt || null,
      reviewed_by: review.reviewedBy || null
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase content-suspension persistence failed');
    throw new Error('Supabase content-suspension persistence failed (' + response.status + '): ' + detail.slice(0, 300));
  }
  return { persisted: true };
}

export async function updateContentSuspension(reviewId, decision) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reason: 'not-configured' };
  }
  const url = SUPABASE_URL + '/rest/v1/' + encodeURIComponent(CONTENT_SUSPENSION_TABLE) + '?review_id=eq.' + encodeURIComponent(reviewId);
  const response = await fetch(url, { method: 'PATCH', headers: headers('return=minimal'), body: JSON.stringify(decision) });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase content-suspension decision update failed');
    throw new Error('Supabase content-suspension decision update failed (' + response.status + '): ' + detail.slice(0, 300));
  }
  return { persisted: true };
}

export async function loadContentSuspensionState() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    if (REQUIRE_DURABLE_PERSISTENCE) throw new Error('Supabase durable persistence is required but not configured');
    return { persisted: false, reviews: [] };
  }
  const url = SUPABASE_URL + '/rest/v1/' + encodeURIComponent(CONTENT_SUSPENSION_TABLE) + '?decision=eq.pending&select=review_id,fingerprint,account_id,status,decision,evidence,created_at,reviewed_at,reviewed_by&order=created_at.asc&limit=5000';
  const response = await fetch(url, { method: 'GET', headers: headers('return=representation') });
  if (!response.ok) {
    const detail = await response.text().catch(() => 'Supabase content-suspension state load failed');
    throw new Error('Supabase content-suspension state load failed (' + response.status + '): ' + detail.slice(0, 300));
  }
  return { persisted: true, reviews: await response.json() };
}
