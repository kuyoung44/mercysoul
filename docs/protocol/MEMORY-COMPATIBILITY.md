# Memory Contract Compatibility Policy

**Baseline:** MSD-MEM-001 1.0.0  
**Provider connection gate:** CLOSED until all required checks pass.

## Compatibility promise

A change advertised as backward-compatible must preserve all previously valid v1 records and must not cause a conforming v1 consumer to reject or reinterpret them.

The frozen v1 schema intentionally closes record objects and enumerations. Consumers must not assume that new top-level fields or new enum values can be added safely. The `content` object is the designated extensible payload area; unknown content keys must be ignored unless a consumer explicitly understands them.

## Required test classes

### 1. Schema and fixture validation
- Valid baseline records pass.
- Missing required fields fail.
- Unknown top-level and closed nested fields fail.
- Unknown category, source, verification, access, or lifecycle enum values fail.
- Invalid UUID/date-time values fail in implementations that assert JSON Schema formats.
- Empty or overlong keys fail.
- Duplicate allowed-consumer entries fail.

### 2. Backward compatibility
- Every retained v1 fixture continues to pass unchanged.
- Existing field meanings and nullability remain stable.
- New content keys do not alter the meaning of existing keys.
- Old consumers can ignore unrecognised content keys.
- No v1 schema file is overwritten after release.

### 3. Security and isolation
These are runtime integration tests, not properties proven by JSON Schema:
- Tenant/workspace isolation is enforced server-side.
- Consumer allowlists and classification are enforced before context export.
- Revoked consumers cannot retrieve memory.
- Providers cannot write memory unless a separately authorised write capability is granted.
- Secrets and restricted records are excluded from model prompts and logs.
- Every read, write, export, migration, and deletion is auditable.

### 4. Migration and recovery
- Migrations are tested on a staging copy.
- Pre-migration backup/restore is verified.
- Rollback is exercised.
- Production data and credentials are never used for experiments.

## Release gate

A provider adapter remains disabled until:
1. Schema tests pass.
2. Compatibility tests pass against all retained fixtures.
3. Security integration tests pass.
4. Provider data-minimisation and retention behaviour are reviewed.
5. Human approval is recorded.

A green schema test alone does not certify tenant isolation, provider privacy, or production readiness.
