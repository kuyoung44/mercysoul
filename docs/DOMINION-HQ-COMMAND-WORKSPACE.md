# MercySoul Dominion HQ — Command Workspace v1

## Purpose
A phone-first, command-driven workspace that connects the MercySoul Dominion operating divisions while preserving founder authority, human dignity, privacy, and evidence-based execution.

## Eight divisions
1. Dominion Word — constitution, mission, policies, knowledge.
2. Command HQ — natural-language intake, routing, preview, approvals.
3. Vision Brain — research, analysis, strategy, decision support.
4. Creation Studio — websites, software, art, branding.
5. Operations HQ — projects, tasks, schedules, delivery.
6. Revenue HQ — offers, customers, payment records, revenue evidence.
7. Security HQ — access, privacy, audit, verification.
8. Legacy Vault — backups, continuity, restoration evidence.

## Current implementation
- `public/dominion-hq.html` is a responsive, standalone browser workspace.
- Command input creates a local preview and suggests relevant divisions.
- When served by the MercySoul OS backend, it attempts the existing `POST /api/command-center/plan` endpoint.
- If offline or the endpoint is unavailable, local preview still works.
- Activity history is stored locally in the current browser only.
- The page does not call the execute endpoint and cannot perform production actions.

## Safety boundary
- Preview is not approval.
- A prepared plan is not execution.
- No deployment, merge, payment, withdrawal, deletion, credential change, or external message is enabled from this page.
- Durable cross-device history is not claimed until the database connection, access controls, backup, and restore path are independently verified.
- Production deployment requires a separate review and explicit authorization.

## Verification checklist
- [ ] Open on a narrow mobile viewport.
- [ ] Prepare a normal command and confirm the preview is displayed.
- [ ] Prepare a sensitive/live command and confirm it is marked HOLD.
- [ ] Confirm activity history survives a page reload on the same browser.
- [ ] Confirm offline preview still works.
- [ ] Confirm server planning works only when the backend route is available.
- [ ] Confirm no execution endpoint is called by the page.
- [ ] Run repository test suite and deployment preview checks before merging.

## Current status
Source files are staged for review on a feature branch. This document does not claim the page is deployed or production-verified.
