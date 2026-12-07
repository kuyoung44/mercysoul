import express from 'express';
import { config } from '../../config.js';
import { chatRateLimit } from '../../middleware/rateLimit.js';
import { getTrackingSnapshot, normalizeTrackingEvent, recordTrackingEvent } from '../tracking-intelligence.js';

const router = express.Router();
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const TABLE = process.env.SUPABASE_TRACKING_TABLE || 'mercysoul_tracking_events';
const durableRequired = String(process.env.REQUIRE_DURABLE_PERSISTENCE || 'false').toLowerCase() === 'true';

function isAdmin(req) {
  const supplied = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const expected = String(config.ADMIN_API_TOKEN || '').trim();
  return Boolean(expected && supplied && supplied === expected);
}

function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  return res.status(config.ADMIN_API_TOKEN ? 401 : 503).json({
    ok: false,
    error: config.ADMIN_API_TOKEN ? 'Administrator authentication required.' : 'ADMIN_API_TOKEN is not configured.',
  });
}

async function persist(event) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    if (durableRequired) throw Object.assign(new Error('Durable tracking storage is required but Supabase is not configured.'), { statusCode: 503 });
    return { persisted: false, mode: 'process-memory' };
  }
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(TABLE)}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      event_id: event.eventId,
      event_type: event.eventType,
      source: event.source,
      occurred_at: event.occurredAt,
      properties: event.properties,
    }),
  });
  if (!response.ok) throw Object.assign(new Error(`Tracking persistence failed (${response.status}).`), { statusCode: 503 });
  return { persisted: true, mode: 'supabase' };
}

async function loadEvents(days = 30, limit = 100) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const query = new URLSearchParams({
    select: 'event_id,event_type,source,occurred_at,properties',
    occurred_at: `gte.${since}`,
    order: 'occurred_at.desc',
    limit: String(limit),
  });
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(TABLE)}?${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw Object.assign(new Error('Could not load tracking events.'), { statusCode: 503 });
  return (await response.json()).map((row) => ({
    eventId: row.event_id, eventType: row.event_type, source: row.source,
    occurredAt: row.occurred_at, properties: row.properties || {},
  }));
}

router.post('/events', chatRateLimit, async (req, res, next) => {
  try {
    const event = normalizeTrackingEvent(req.body || {});
    const storage = await persist(event);
    recordTrackingEvent(event);
    return res.status(202).json({ ok: true, eventId: event.eventId, storage });
  } catch (error) {
    return next(error);
  }
});

router.get('/status', (_req, res) => res.json({
  ok: true,
  service: 'Dominion Tracking Intelligence',
  version: '1.0.0',
  eventTypes: 12,
  durableStorageConfigured: Boolean(SUPABASE_URL && SUPABASE_KEY),
  durableStorageRequired: durableRequired,
  privacy: 'No covert location, device, or personal identity tracking. Event properties are allow-listed and sensitive keys are discarded.',
}));

router.get('/summary', requireAdmin, async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(1, Number(req.query.days) || 30));
    const events = await loadEvents(days, 500);
    if (!events) return res.json({ ok: true, ...getTrackingSnapshot({ days }), aggregationScope: 'up to 5000 recent in-process events' });
    const snapshot = summarize(events, days);
    return res.json({ ok: true, ...snapshot, persistence: 'supabase', aggregationScope: 'latest 500 events in selected window' });
  } catch (error) {
    return next(error);
  }
});

router.get('/events', requireAdmin, async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(1, Number(req.query.days) || 30));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const events = await loadEvents(days, limit);
    return res.json({ ok: true, events: events || getTrackingSnapshot({ days, limit }).events });
  } catch (error) {
    return next(error);
  }
});

function summarize(events, days) {
  const byType = {};
  for (const event of events) byType[event.eventType] = (byType[event.eventType] || 0) + 1;
  const pageViews = events.filter((event) => event.eventType === 'page_view');
  return {
    version: '1.0.0', windowDays: days, generatedAt: new Date().toISOString(),
    totals: {
      events: events.length,
      visitors: new Set(pageViews.map((event) => event.properties?.sessionId).filter(Boolean)).size,
      leads: byType.lead_created || 0, purchases: byType.purchase_completed || 0,
      completedTasks: byType.task_completed || 0, deployments: byType.deployment_succeeded || 0,
      securityAlerts: byType.security_alert || 0,
    },
    byType, events: events.slice(0, 50),
  };
}

export default router;
