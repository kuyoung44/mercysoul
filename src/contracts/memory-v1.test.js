import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const schemaPath = resolve(root, "schemas/memory/v1/memory.schema.json");
const manifestPath = resolve(root, "docs/protocol/FREEZE-MANIFEST.json");
const schemaText = readFileSync(schemaPath, "utf8");
const schema = JSON.parse(schemaText);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

const validRecord = {
  schema_version: "1.0",
  memory_id: "2f1c0d7e-5b9a-4c3d-8e1f-6a7b9c0d1e2f",
  owner_id: "3a2b1c0d-9e8f-4a7b-8c6d-5e4f3a2b1c0d",
  workspace_id: null,
  category: "projects",
  key: "mercysoul_vision_brain",
  content: { title: "MercySoul Vision Brain", extensible_note: "unknown content keys are allowed" },
  source: { type: "founder_approved", reference: null },
  verification: { status: "verified", verified_at: "2026-12-19T00:00:00Z" },
  access: { classification: "internal", allowed_consumers: ["mercysoul_internal"] },
  lifecycle: {
    status: "active",
    created_at: "2026-12-19T00:00:00Z",
    updated_at: "2026-12-19T00:00:00Z",
    expires_at: null
  }
};

const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const uuid = value => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const dateTime = value => typeof value === "string" && Number.isFinite(Date.parse(value));
const onlyKeys = (value, allowed) => Object.keys(value).every(key => allowed.includes(key));

function validateRecord(record) {
  const errors = [];
  const required = schema.required;
  if (!isObject(record)) return ["record must be an object"];
  for (const key of required) if (!(key in record)) errors.push(`missing:${key}`);
  if (!onlyKeys(record, Object.keys(schema.properties))) errors.push("unknown top-level property");
  if (record.schema_version !== "1.0") errors.push("schema_version");
  if (!uuid(record.memory_id)) errors.push("memory_id");
  if (!uuid(record.owner_id)) errors.push("owner_id");
  if (record.workspace_id !== undefined && record.workspace_id !== null && !uuid(record.workspace_id)) errors.push("workspace_id");
  if (!schema.properties.category.enum.includes(record.category)) errors.push("category");
  if (typeof record.key !== "string" || record.key.length < 1 || record.key.length > 160) errors.push("key");
  if (!isObject(record.content)) errors.push("content");
  if (!isObject(record.source) || !onlyKeys(record.source, ["type", "reference"]) || !schema.properties.source.properties.type.enum.includes(record.source.type)) errors.push("source");
  if (record.source?.reference !== undefined && record.source.reference !== null && typeof record.source.reference !== "string") errors.push("source.reference");
  if (!isObject(record.verification) || !onlyKeys(record.verification, ["status", "verified_at"]) || !schema.properties.verification.properties.status.enum.includes(record.verification.status)) errors.push("verification");
  if (record.verification?.verified_at !== undefined && record.verification.verified_at !== null && !dateTime(record.verification.verified_at)) errors.push("verification.verified_at");
  if (!isObject(record.access) || !onlyKeys(record.access, ["classification", "allowed_consumers"])) errors.push("access");
  if (record.access && !schema.properties.access.properties.classification.enum.includes(record.access.classification)) errors.push("access.classification");
  if (record.access && (!Array.isArray(record.access.allowed_consumers) || record.access.allowed_consumers.some(x => typeof x !== "string" || !x.length) || new Set(record.access.allowed_consumers).size !== record.access.allowed_consumers.length)) errors.push("access.allowed_consumers");
  if (!isObject(record.lifecycle) || !onlyKeys(record.lifecycle, ["status", "created_at", "updated_at", "expires_at"])) errors.push("lifecycle");
  if (record.lifecycle && !schema.properties.lifecycle.properties.status.enum.includes(record.lifecycle.status)) errors.push("lifecycle.status");
  for (const key of ["created_at", "updated_at"]) if (!dateTime(record.lifecycle?.[key])) errors.push(`lifecycle.${key}`);
  if (record.lifecycle?.expires_at !== undefined && record.lifecycle.expires_at !== null && !dateTime(record.lifecycle.expires_at)) errors.push("lifecycle.expires_at");
  return errors;
}

test("freeze manifest pins the canonical schema Git blob", () => {
  const gitBlob = createHash("sha1").update(`blob ${Buffer.byteLength(schemaText)}\0`).update(schemaText).digest("hex");
  assert.equal(manifest.contract_release, "1.0.0");
  assert.equal(manifest.record_schema_version, "1.0");
  assert.equal(manifest.status, "frozen");
  assert.match(manifest.freeze_commit_sha, /^[0-9a-f]{40}$/);
  assert.equal(manifest.provider_connection_gate, "closed_pending_runtime_security_and_provider_privacy_tests");
  assert.equal(manifest.canonical_schema.git_blob_sha1, gitBlob);
  assert.equal(schema.properties.schema_version.const, "1.0");
});

test("baseline record remains valid, including extensible content keys", () => {
  assert.deepEqual(validateRecord(validRecord), []);
});

test("missing required fields are rejected", () => {
  const record = structuredClone(validRecord);
  delete record.owner_id;
  assert.ok(validateRecord(record).includes("missing:owner_id"));
});

test("unknown top-level and closed nested fields are rejected", () => {
  const top = { ...validRecord, surprise: true };
  assert.ok(validateRecord(top).includes("unknown top-level property"));
  const nested = structuredClone(validRecord);
  nested.source.extra = true;
  assert.ok(validateRecord(nested).includes("source"));
});

test("unknown enum values are rejected", () => {
  const record = structuredClone(validRecord);
  record.category = "unknown_category";
  assert.ok(validateRecord(record).includes("category"));
});

test("invalid identifiers, keys and timestamps are rejected", () => {
  const record = structuredClone(validRecord);
  record.memory_id = "not-a-uuid";
  record.key = "";
  record.lifecycle.created_at = "not-a-date";
  const errors = validateRecord(record);
  assert.ok(errors.includes("memory_id"));
  assert.ok(errors.includes("key"));
  assert.ok(errors.includes("lifecycle.created_at"));
});

test("duplicate consumer permissions are rejected", () => {
  const record = structuredClone(validRecord);
  record.access.allowed_consumers = ["provider-a", "provider-a"];
  assert.ok(validateRecord(record).includes("access.allowed_consumers"));
});

test("new content keys do not invalidate the v1 record", () => {
  const record = structuredClone(validRecord);
  record.content.future_optional_field = { safe_to_ignore: true };
  assert.deepEqual(validateRecord(record), []);
});
