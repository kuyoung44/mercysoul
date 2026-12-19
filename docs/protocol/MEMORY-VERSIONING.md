# Memory Contract Versioning

**Applies to:** MSD-MEM-001  
**Current release:** 1.0.0  
**Current record marker:** `schema_version: "1.0"`

MercySoul uses semantic versioning for contract releases: `MAJOR.MINOR.PATCH`.

## PATCH — 1.0.x

Permitted: documentation clarifications, examples, test improvements, and implementation fixes that do not change accepted record shape, field meaning, validation, defaults, or security interpretation.

A patch must not silently broaden access or change record meaning.

## MINOR — 1.x.0

Permitted only for demonstrably backward-compatible additions. Under the frozen v1.0 schema, top-level fields, nested closed-object fields, required-field rules, and enumerated categories/status values are closed. Therefore a new field or enum value is **not** automatically a minor-compatible change.

For v1.x, additions may be made within the existing open `content` object only when old consumers can safely ignore the new content key and the meaning of existing keys remains unchanged. Such additions require compatibility tests against every retained v1 fixture and consumer contract.

If an addition cannot meet that condition, it requires a major version.

## MAJOR — 2.0.0

Required for changes to required fields, field types, identifiers, category/status enums, top-level or nested record structure, validation constraints, access semantics, lifecycle semantics, or any change that can cause an existing v1 consumer to reject or misinterpret a record.

## Change control

Every proposed change must include:

1. Change request and rationale.
2. Schema diff and data-impact assessment.
3. Backward-compatibility matrix for stored records and supported consumers.
4. Positive, negative, migration, and security tests.
5. Migration and rollback plan where stored data is affected.
6. Human approval before merge or deployment.
7. Updated manifest, release notes, and immutable version history.

Never edit a released schema in place. Publish a new versioned schema path and retain the prior schema for validation and migration.

## Deprecation

Deprecation requires advance notice, a documented replacement, usage assessment, migration guidance, and a removal version. No consumer may be silently forced onto a breaking contract.
