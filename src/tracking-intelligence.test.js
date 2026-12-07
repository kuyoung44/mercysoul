import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearTrackingEventsForTests, getTrackingSnapshot, normalizeTrackingEvent, recordTrackingEvent,
} from './tracking-intelligence.js';

test('accepts supported events and removes sensitive properties', () => {
  const event = normalizeTrackingEvent({
    eventType: 'page_view', source: 'website',
    properties: { page: '/home', campaign: 'launch', email: 'private@example.com', latitude: 6.5, count: 3 },
  });
  assert.equal(event.eventType, 'page_view');
  assert.deepEqual(event.properties, { page: '/home', campaign: 'launch', count: 3 });
});

test('rejects unknown event types and future timestamps', () => {
  assert.throws(() => normalizeTrackingEvent({ eventType: 'track_person' }), { code: 'INVALID_EVENT_TYPE' });
  assert.throws(() => normalizeTrackingEvent({ eventType: 'page_view', occurredAt: '2999-01-01T00:00:00Z' }), { code: 'INVALID_EVENT_TIMESTAMP' });
});

test('summarizes recorded events without exposing raw identity', () => {
  clearTrackingEventsForTests();
  recordTrackingEvent(normalizeTrackingEvent({ eventType: 'page_view', properties: { sessionId: 'session-1' } }));
  recordTrackingEvent(normalizeTrackingEvent({ eventType: 'lead_created' }));
  const snapshot = getTrackingSnapshot();
  assert.equal(snapshot.totals.events, 2);
  assert.equal(snapshot.totals.visitors, 1);
  assert.equal(snapshot.totals.leads, 1);
  clearTrackingEventsForTests();
});
