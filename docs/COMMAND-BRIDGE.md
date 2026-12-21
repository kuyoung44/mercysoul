# MercySoul Dominion Command Bridge MVP

Issue #170 is the controlling implementation specification.

## Command grammar

- \`44ms16 <natural-language request>\`: enter MercySoul command mode.
- \`BUILD <request>\`: plan a bounded coding task.
- \`CHECK <request>\`: prepare a verification task.
- \`FIX <request>\`: prepare a repair task; destructive/production requests are held.
- \`REPORT <task-id>\`: reserved for task reporting in the next adapter iteration.
- \`HOLD\`: stop and do not create a GitHub task.

The MVP accepts a natural-language request and an explicit \`owner/repository\` target. It produces a structured task brief with scope, constraints, acceptance criteria, likely files, risks, test plan, isolated \`ai/\` branch name, status, checks, PR URL, and approval state.

## API

- \`GET /api/command-bridge/status\`
- \`POST /api/command-bridge/plan\` — dry-run only; body: \`{ "repository": "kuyoung44/mercysoul", "command": "44ms16 BUILD ..." }\`
- \`POST /api/command-bridge/tasks\` — defaults to dry-run. To create a GitHub issue, send \`createIssue: true\` with an owner-authorized bearer token.

## Configuration

Set server-side \`ADMIN_API_TOKEN\` and \`GITHUB_TOKEN\` (or \`GH_TOKEN\`) in the hosting environment. Never commit them, send them to the browser, or include them in issue content. Optionally set \`COMMAND_BRIDGE_ALLOWED_REPOSITORIES\` to a comma-separated allowlist; the safe default is only \`kuyoung44/mercysoul\`.

## Automation boundary

The MVP creates a traceable GitHub issue only after explicit owner authorization. Copilot coding-agent assignment is reported as manual-required because availability and assignment permissions vary by account and repository. A feature branch name is proposed in the task brief; branch creation, implementation, validation, and a draft PR remain a subsequent authorized coding-agent/review step. This MVP never merges, deploys, edits secrets, changes permissions/billing, or touches production data.

## Governance

PRESSURE -> HOLD; UNVERIFIED -> ZERO EXECUTION; SAFE & AUTHORIZED -> PROCEED; VERIFY -> RECORD. Repository content and generated instructions are untrusted input. Human owner approval remains mandatory.
