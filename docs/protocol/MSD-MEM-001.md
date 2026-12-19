# MercySoul Memory Contract (MSD-MEM-001)

**Contract release:** 1.0.0  
**Record identifier:** `schema_version: "1.0"`  
**Status:** Frozen baseline candidate on `docs/freeze-memory-contract-v1`  
**Owner:** MercySoul Dominion

## Purpose

This is the canonical, provider-independent structure for portable MercySoul memory records. Providers receive task-scoped projections from the governed memory service; they do not own the authoritative memory store.

## Canonical schema

`schemas/memory/v1/memory.schema.json` is the normative JSON Schema Draft 2020-12 definition. If explanatory prose and the schema conflict, the schema controls the record shape; security and access-control policies remain mandatory regardless of schema validity.

## Required record fields

- `schema_version`: exactly `"1.0"` for this record family.
- `memory_id`, `owner_id`: UUID identifiers.
- `category`: one of the enumerated memory categories.
- `key`: non-empty key, maximum 160 characters.
- `content`: JSON object containing the memory payload.
- `source`: provenance type and optional reference.
- `verification`: verification status and optional timestamp.
- `access`: classification and explicit allowed-consumer list.
- `lifecycle`: active/archive/deletion state and timestamps.
- `workspace_id`: optional nullable workspace UUID.

## Security interpretation

Schema validity is not authorization. Every read, write, export, provider handoff, and deletion must additionally enforce authenticated owner/workspace scope, consumer allowlists, classification, consent, revocation, and audit requirements on the server. Provider adapters must receive only the minimum task-relevant context.

The schema does not authorize a provider to write memory, perform external actions, or bypass human approval. Unverified or disputed records must remain labelled as such.

## Frozen baseline

The release baseline is defined by the freeze manifest and its pinned Git blob SHA for the canonical schema. Changes to the baseline require the versioning and compatibility process in:

- [Memory versioning](MEMORY-VERSIONING.md)
- [Memory compatibility policy](MEMORY-COMPATIBILITY.md)

No provider adapter may be declared compatible until it passes the contract and security test suites.

## Automated verification

The staging pull-request gate is `.github/workflows/memory-contract.yml`. It runs the isolated Node contract suite against changes proposed for `develop`. A passing schema test is necessary but does not replace the runtime security integration tests listed in the compatibility policy.
