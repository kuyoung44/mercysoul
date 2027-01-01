# MercySoul Vision Brain cleanup review

**Branch:** `chore/vision-brain-cleanup-review`  
**Base:** `main`  
**Status:** Audit only — no production files or live links changed.

## Guardrails

- Preserve the active application entry points, API routes, AI orchestration, authentication, Supabase schemas/migrations, Vercel configuration, security controls, and governance/ownership records.
- Do not remove a file solely because its name looks old or duplicated.
- Do not remove a public link until its destination, inbound references, and replacement/redirect are verified.
- Do not merge or deploy cleanup changes without founder review.

## Initial findings

| Candidate | Why it needs review | Safe next action |
|---|---|---|
| `UPGRADE-2.8.0-STATUS.md`, `.txt`, `STATUS2.txt` … `STATUS6.txt`, `UPGRADE-2.8.0-READY.md` | Several tiny status snapshots appear to be historical progress notes. | Check repository references and commit history; consolidate only if no operational consumer depends on them. |
| `DEPLOY_TRIGGER_2026-09-28.md` | Dated deployment note may be historical. | Verify no workflow or deployment process reads it; archive or remove only after confirmation. |
| `render.yaml`, `render-staging.yaml`, `railway.json` | Alternative-provider deployment manifests may be unused while Vercel is the preferred host. | Inspect workflows, docs, and service configuration; retain any staging, fallback, or recovery role. |
| `OBSIDIAN/04-DEPLOYMENTS/Render.md` | Documentation for an alternative deployment provider. | Update or archive only if the provider is confirmed retired. |
| README and public HTML links | Potential stale or duplicated navigation. | Crawl internal links and confirm each destination before changing navigation. |

## Explicitly protected areas

- `api/`, `src/`, `lib/`, `middleware/`, `components/`
- `public/` application pages and policies
- `supabase/` schemas, functions, and migrations
- `.github/workflows/` until each workflow's triggers and consumers are understood
- `.env.example` and deployment configuration until environment-variable usage is mapped
- Security, privacy, safety, governance, brand, and founder-ownership records

## Verification required before any deletion

1. Search source, workflows, docs, and HTML for references to each candidate.
2. Check Git history and active deployment configuration.
3. Run the repository's existing checks and tests.
4. Inspect the generated diff for accidental route, link, environment, or policy changes.
5. Present exact files and rationale for review before merge/deploy.

## Current outcome

No files deleted. No live website links changed. This report records a conservative cleanup plan so that the review branch is safe to inspect.
