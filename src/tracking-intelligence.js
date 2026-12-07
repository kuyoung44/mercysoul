import { randomUUID } from 'node:crypto';

export const TRACKING_VERSION = '1.0.0';
export const EVENT_TYPES = Object.freeze([
  'page_view', 'lead_created', 'checkout_started', 'purchase_completed',
  'task_started', 'task_completed', 'deployment_succeeded', 'deployment_failed',
  'test_run', 'security_alert', 'asset_registered', 'customer_feedback',
]);
const FORBIDDEN_KEYS = /(?:email|phone|address|latitude|longitude|location|password|secret|token|credential|full.?name|first.?name|last.?name|ip.?address|birth.?date)/i;
const MAX_EVENTS = 5000;
const memoryEvents = [];

function cleanProperties(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const output = {};
  for (const [key, value] of Object.entries(input).slice(0, 20)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) || FORBIDDEN_KEYS.test(key)) continue;
    if (typeof value === 'string' && value.length <= 100) output[key] = value;
    else if (typeof value === 'number' && Number.isFinite(value)) output[key] = value;
    else if (typeof value === 'boolean') output[key] = value;
  }
  return output;
}

export function normalizeTrackingEvent(input = {}, now = new Date()) {
  const eventType = String(input.eventType || '').trim().toLowerCase();
  if (!EVENT_TYPES.includes(eventType)) {
    const error = new Error('Unsupported tracking event type.');
    error.statusCode = 400;
    error.code = 'INVALID_EVENT_TYPE';
    throw error;
  }
  const occurredAt = input.occurredAt ? new Date(input.occurredAt) : now;
  if (Number.isNaN(occurredAt.getTime()) || occurredAt.getTime() > now.getTime() + 5 * 60_000) {
    const error = new Error('Event timestamp is invalid or in the future.');
    error.statusCode = 400;
    error.code = 'INVALID_EVENT_TIMESTAMP';
    throw error;
  }
  return Object.freeze({
    eventId: randomUUID(),
    eventType,
    source: String(input.source || 'dominion-web').slice(0, 40),
    occurredAt: occurredAt.toISOString(),
    properties: cleanProperties(input.properties),
  });
}

export function recordTrackingEvent(event) {
  memoryEvents.push(event);
  if (memoryEvents.length > MAX_EVENTS) memoryEvents.splice(0, memoryEvents.length - MAX_EVENTS);
  return event;
}

export function getTrackingSnapshot({ days = 30, limit = 50, now = new Date() } = {}) {
  const boundedDays = Math.min(90, Math.max(1, Number(days) || 30));
  const boundedLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const cutoff = now.getTime() - boundedDays * 86400_000;
  const recent = memoryEvents.filter((event) => Date.parse(event.occurredAt) >= cutoff);
  const byType = Object.fromEntries(EVENT_TYPES.map((type) => [type, 0]));
  for (const event of recent) byType[event.eventType] = (byType[event.eventType] || 0) + 1;
  return Object.freeze({
    version: TRACKING_VERSION,
    windowDays: boundedDays,
    generatedAt: now.toISOString(),
    totals: {
      events: recent.length,
      visitors: new Set(recent.filter((event) => event.eventType === 'page_view').map((event) => event.properties.sessionId).filter(Boolean)).size,
      leads: byType.lead_created,
      purchases: byType.purchase_completed,
      completedTasks: byType.task_completed,
      deployments: byType.deployment_succeeded,
      securityAlerts: byType.security_alert,
    },
    byType,
    events: recent.slice(-boundedLimit).reverse(),
    persistence: 'process-memory',
  });
}

export function clearTrackingEventsForTests() {
  memoryEvents.length = 0;
}
