/**
 * MercySoul WealthBase security boundary.
 * In-memory controls only: persistence, authentication, encryption-at-rest,
 * and deployment policy must be supplied by a separately reviewed host layer.
 */
import { createHash, randomUUID } from 'node:crypto';

const ROLES = new Set(['owner', 'finance_admin', 'read_only']);
const SCOPES = new Set(['personal', 'business']);
const SECRET_KEYS = /password|passwd|secret|token|api.?key|authorization|cookie|card.?number|cvv|cvc|bank.?account|account.?number|private.?key/i;
const CONSUMED_APPROVALS = new Set();
const ACTIONS = new Set([
  'send_message', 'publish', 'purchase', 'transfer_funds',
  'create_payment', 'change_account', 'deploy', 'write_production_data'
]);

export function assertWealthBaseActor(actor, requiredRole = 'owner') {
  if (!actor || typeof actor.id !== 'string' || !actor.id.trim()) {
    throw new Error('WEALTHBASE_ACTOR_REQUIRED');
  }
  if (!ROLES.has(actor.role)) throw new Error('WEALTHBASE_ROLE_INVALID');
  if (requiredRole === 'owner' && actor.role !== 'owner') throw new Error('WEALTHBASE_FORBIDDEN');
  if (requiredRole === 'finance_admin' && !['owner', 'finance_admin'].includes(actor.role)) {
    throw new Error('WEALTHBASE_FORBIDDEN');
  }
  return { id: actor.id, role: actor.role };
}

export function assertWealthBaseScope(scope) {
  if (!SCOPES.has(scope)) throw new Error('WEALTHBASE_SCOPE_INVALID');
  return scope;
}

export function redactWealthBaseSecrets(value) {
  if (Array.isArray(value)) return value.map(redactWealthBaseSecrets);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key,
    SECRET_KEYS.test(key) ? '[REDACTED]' : redactWealthBaseSecrets(item)
  ]));
}

export function createWealthBaseAuditLog() {
  const entries = [];
  let previousHash = 'GENESIS';
  return Object.freeze({
    append({ actor, event, scope, details = {} } = {}) {
      const safeActor = assertWealthBaseActor(actor);
      assertWealthBaseScope(scope);
      if (typeof event !== 'string' || !event.trim()) throw new Error('WEALTHBASE_EVENT_REQUIRED');
      const payload = {
        id: randomUUID(),
        actorId: safeActor.id,
        event: event.trim(),
        scope,
        details: redactWealthBaseSecrets(details),
        previousHash,
        createdAt: new Date().toISOString()
      };
      const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
      const entry = Object.freeze({ ...payload, hash });
      entries.push(entry);
      previousHash = hash;
      return entry;
    },
    list() { return entries.map((entry) => ({ ...entry })); },
    verify() {
      let prior = 'GENESIS';
      for (const entry of entries) {
        const { hash, ...payload } = entry;
        const expected = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
        if (payload.previousHash !== prior || hash !== expected) return false;
        prior = hash;
      }
      return true;
    }
  });
}

export function createSecureApproval({ actor, action, description, scope, amount = null, currency = 'NGN', ttlMs = 10 * 60 * 1000 } = {}) {
  const safeActor = assertWealthBaseActor(actor);
  assertWealthBaseScope(scope);
  if (!ACTIONS.has(action)) throw new Error('WEALTHBASE_ACTION_INVALID');
  if (typeof description !== 'string' || !description.trim()) throw new Error('WEALTHBASE_DESCRIPTION_REQUIRED');
  if (!Number.isFinite(ttlMs) || ttlMs < 1000 || ttlMs > 60 * 60 * 1000) throw new Error('WEALTHBASE_TTL_INVALID');
  if (amount !== null && (!Number.isFinite(Number(amount)) || Number(amount) < 0)) throw new Error('WEALTHBASE_AMOUNT_INVALID');
  return Object.freeze({
    id: randomUUID(),
    actorId: safeActor.id,
    action,
    description: description.trim(),
    scope,
    amount: amount === null ? null : Number(amount),
    currency,
    status: 'pending_approval',
    expiresAt: Date.now() + ttlMs,
    externalMutation: false
  });
}

/**
 * Explicitly acknowledges an approval request. This never invokes the action.
 * A host integration must separately re-authenticate, re-authorize and execute.
 */
export function acknowledgeSecureApproval(request, { actor, confirm = false, now = Date.now() } = {}) {
  const safeActor = assertWealthBaseActor(actor);
  if (!request || request.status !== 'pending_approval' || CONSUMED_APPROVALS.has(request.id)) throw new Error('WEALTHBASE_APPROVAL_NOT_PENDING');
  if (safeActor.id !== request.actorId) throw new Error('WEALTHBASE_APPROVAL_ACTOR_MISMATCH');
  if (now > request.expiresAt) return { ...request, status: 'expired', externalMutation: false };
  if (confirm !== true) return { ...request, externalMutation: false };
  CONSUMED_APPROVALS.add(request.id);
  return {
    ...request,
    status: 'approved_for_separate_review',
    acknowledgedAt: new Date(now).toISOString(),
    externalMutation: false,
    execution: 'NOT_PERFORMED'
  };
}
