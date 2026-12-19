import test from "node:test";
import assert from "node:assert/strict";

// Executable reference model for the runtime security requirements.
// This is a test oracle, NOT a production authorization implementation.
const rank = { public: 0, internal: 1, confidential: 2, restricted: 3 };
const validOperations = new Set(["read", "provider_handoff", "export", "write", "delete"]);

export function evaluateMemoryAccess({
  actor,
  record,
  operation,
  consent = null,
  revokedConsumers = [],
  now = "2026-12-19T00:00:00.000Z"
}) {
  const deny = reason => ({ allowed: false, reason, audit: { outcome: "denied", operation } });
  if (!validOperations.has(operation)) return deny("operation_not_permitted");
  if (!actor?.authenticated || !actor?.id) return deny("authentication_required");
  if (!record || typeof record !== "object") return deny("record_not_found");
  if (actor.id !== record.owner_id) return deny("owner_scope_mismatch");
  if ((actor.workspace_id ?? null) !== (record.workspace_id ?? null)) return deny("workspace_scope_mismatch");
  if (record.lifecycle?.status === "deleted") return deny("record_deleted");
  if (record.lifecycle?.status === "archived" && ["read", "provider_handoff", "export"].includes(operation)) {
    return deny("record_archived");
  }

  const isOwner = actor.kind === "owner";
  const isMemoryService = actor.kind === "memory_service";
  const consumerId = actor.consumer_id;

  if (operation === "write" && !isOwner && !isMemoryService) return deny("provider_write_forbidden");
  if (operation === "delete" && !isOwner && !isMemoryService) return deny("delete_requires_privileged_actor");

  if (["read", "provider_handoff", "export"].includes(operation)) {
    if (!consumerId || !record.access?.allowed_consumers?.includes(consumerId)) {
      return deny("consumer_not_allowlisted");
    }
    if (revokedConsumers.includes(consumerId)) return deny("consumer_revoked");
    const clearance = rank[actor.clearance];
    const classification = rank[record.access?.classification];
    if (clearance === undefined || classification === undefined || clearance < classification) {
      return deny("classification_clearance_insufficient");
    }
  }

  if (operation === "provider_handoff") {
    if (!consent?.active || consent.owner_id !== record.owner_id ||
        consent.consumer_id !== consumerId || !consent.scopes?.includes("memory:read") ||
        (consent.expires_at && Date.parse(consent.expires_at) <= Date.parse(now))) {
      return deny("valid_scoped_consent_required");
    }
  }

  return {
    allowed: true,
    reason: "authorized",
    audit: {
      outcome: "allowed",
      operation,
      owner_id: record.owner_id,
      memory_id: record.memory_id,
      consumer_id: consumerId ?? null,
      classification: record.access?.classification ?? null
    }
  };
}

const owner = "11111111-1111-4111-8111-111111111111";
const workspace = "22222222-2222-4222-8222-222222222222";
const memory = "33333333-3333-4333-8333-333333333333";
const provider = "provider-alpha";
const record = () => ({
  memory_id: memory,
  owner_id: owner,
  workspace_id: workspace,
  access: { classification: "confidential", allowed_consumers: [provider] },
  lifecycle: { status: "active" }
});
const actor = (overrides = {}) => ({
  authenticated: true,
  id: owner,
  workspace_id: workspace,
  kind: "provider",
  consumer_id: provider,
  clearance: "confidential",
  ...overrides
});
const consent = () => ({
  active: true,
  owner_id: owner,
  consumer_id: provider,
  scopes: ["memory:read"],
  expires_at: "2027-01-01T00:00:00.000Z"
});
const decide = (overrides = {}) => evaluateMemoryAccess({
  actor: actor(), record: record(), operation: "provider_handoff",
  consent: consent(), now: "2026-12-19T00:00:00.000Z", ...overrides
});

test("permits only an authenticated owner-scoped, workspace-scoped, allowlisted provider with scoped consent", () => {
  const result = decide();
  assert.equal(result.allowed, true);
  assert.equal(result.audit.outcome, "allowed");
  assert.equal(result.audit.memory_id, memory);
});

test("denies unauthenticated callers", () => {
  assert.equal(decide({ actor: actor({ authenticated: false }) }).reason, "authentication_required");
});

test("denies cross-owner access", () => {
  assert.equal(decide({ actor: actor({ id: "44444444-4444-4444-8444-444444444444" }) }).reason, "owner_scope_mismatch");
});

test("denies cross-workspace access even when owner matches", () => {
  assert.equal(decide({ actor: actor({ workspace_id: null }) }).reason, "workspace_scope_mismatch");
});

test("denies consumers not explicitly allowlisted", () => {
  assert.equal(decide({ actor: actor({ consumer_id: "provider-beta" }) }).reason, "consumer_not_allowlisted");
});

test("denies revoked consumers", () => {
  assert.equal(decide({ revokedConsumers: [provider] }).reason, "consumer_revoked");
});

test("denies insufficient classification clearance", () => {
  assert.equal(decide({ actor: actor({ clearance: "internal" }) }).reason, "classification_clearance_insufficient");
});

test("denies missing, mismatched, inactive, unscoped and expired consent", () => {
  assert.equal(decide({ consent: null }).reason, "valid_scoped_consent_required");
  assert.equal(decide({ consent: { ...consent(), consumer_id: "provider-beta" } }).reason, "valid_scoped_consent_required");
  assert.equal(decide({ consent: { ...consent(), active: false } }).reason, "valid_scoped_consent_required");
  assert.equal(decide({ consent: { ...consent(), scopes: ["profile:read"] } }).reason, "valid_scoped_consent_required");
  assert.equal(decide({ consent: { ...consent(), expires_at: "2026-12-18T00:00:00.000Z" } }).reason, "valid_scoped_consent_required");
});

test("blocks provider-originated memory writes regardless of read permission", () => {
  assert.equal(decide({ operation: "write" }).reason, "provider_write_forbidden");
});

test("blocks deleted records and archived records from reads and exports", () => {
  assert.equal(decide({ record: { ...record(), lifecycle: { status: "deleted" } }, operation: "read" }).reason, "record_deleted");
  assert.equal(decide({ record: { ...record(), lifecycle: { status: "archived" } }, operation: "export" }).reason, "record_archived");
});

test("requires privileged owner or memory service for deletion", () => {
  assert.equal(decide({ operation: "delete" }).reason, "delete_requires_privileged_actor");
  assert.equal(decide({ operation: "delete", actor: actor({ kind: "owner" }) }).allowed, true);
});

test("rejects unknown operations and emits a denial audit envelope", () => {
  const result = decide({ operation: "impersonate" });
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "operation_not_permitted");
  assert.equal(result.audit.outcome, "denied");
});

test("provider handoff consent is not implied by a normal read permission", () => {
  const result = evaluateMemoryAccess({
    actor: actor(), record: record(), operation: "read", now: "2026-12-19T00:00:00.000Z"
  });
  assert.equal(result.allowed, true);
  const handoff = evaluateMemoryAccess({
    actor: actor(), record: record(), operation: "provider_handoff", now: "2026-12-19T00:00:00.000Z"
  });
  assert.equal(handoff.reason, "valid_scoped_consent_required");
});
