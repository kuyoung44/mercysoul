# MercySoul WealthBase

MercySoul WealthBase is a governed planning and bookkeeping module for two distinct but related ledgers: personal independence and MercySoul Dominion business activity.

## Current implementation (0.1.0)

- Weighted opportunity screening across fit, cost, time, credibility, and income potential.
- Cashflow summaries for income, expenses, and net position.
- Configurable illustrative allocation plans.
- Approval-request records for consequential external actions.
- Separate personal and business snapshots.
- Explicit governance flags: no production access, no financial execution, and no external mutation.

## Safety contract

This module is deterministic and local to the calling process. It does not connect to banks, payment providers, email, social media, databases, or investment platforms. It does not persist records. An approval record is not an execution command. A separate, explicitly approved integration would be required for any external action, and that integration must independently enforce authorization and verification.

Never enter bank credentials, passwords, card numbers, or other secrets into WealthBase. Opportunity scores are screening aids, not guarantees. Independently verify sponsors, grants, clients, fees, eligibility, contracts, and payment terms. Allocation plans are illustrative budgeting tools, not investment recommendations.

## Verification

Run `npm test` to execute the WealthBase tests alongside the repository's existing Node test suite. The repository-wide test result must be checked before describing the engine as verified.
