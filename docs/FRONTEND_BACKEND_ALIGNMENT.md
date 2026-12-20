# MercySoul Frontend–Backend Alignment Map

**Purpose:** keep the MercySoul Dominion website, MercySoul OS API, and the separate Vision Brain application aligned without conflating their deployment or data boundaries.

**Review basis:** source files on `main` inspected 20 December 2026. This is a source-level map, not proof that every live deployment or integration is healthy.

## 1. System ownership and boundaries

| Layer | Repository | Public/deployment identity observed | Responsibility |
|---|---|---|---|
| MercySoul Dominion main site and OS | `kuyoung44/mercysoul` | `https://mercysoul.vercel.app` | Main public website, MercySoul OS Express backend, API gateway, governance, orchestration, and Supabase persistence |
| MercySoul Vision Brain standalone site | `kuyoung44/MercySoulBrainBox` | Repository metadata lists `https://mercy-soul-brain-box.vercel.app`; its HTML canonical tags currently point to `https://mercysoul.vercel.app` | Separate Vision Brain marketing interface, website inspection, chat, preview-only site-fix endpoint, and blueprint-only agent builder |
| Hosting layer | Vercel | Project-specific configuration | Builds and serves each repository independently; do not assume the two repositories share a Vercel project or environment |
| Main data layer | Supabase projects attached to MercySoul OS | Production and staging are separate projects | Durable application data; schema and policy parity must be established before migrations are rehearsed |

**Rule:** the two repositories are separate applications. A route, environment variable, database table, secret, or deployment in one repository must not be assumed to exist in the other.

## 2. Main Dominion frontend contract

The deployed root route is configured to serve the repository-root `index.html`. That page:

- checks `GET /api/health`;
- submits chat through `POST /api/chat` using `FormData` with a required `message` and optional PDF `file`;
- expects the chat response at `data.reply` (with compatibility fallbacks).

The matching handler is `api/chat.js`. It accepts multipart requests, applies origin/rate/input controls, optionally processes one PDF, calls the configured model provider, and returns the reply in the `{ success, data: { reply } }` envelope.

**Routing correction in this change:** Vercel previously sent every `/api/*` request to `api/index.js`. That handler delegates most paths to `server.js`, which does not register `POST /api/chat`; the dedicated `api/chat.js` handler therefore was not selected by the catch-all route. The Vercel route table now sends `/api/chat` directly to `api/chat.js` before the general API fallback.

Other main-site routes remain on the existing API gateway unless a dedicated route is explicitly declared:

- `GET /api/health` — Express route in `server.js` through `api/index.js`;
- `POST /api/personal/chat` — special-case handler in `api/index.js`, also present in the Express bootstrap;
- other `/api/*` routes — `api/index.js` → `server.js` and its registered routers.

Do not route a dedicated API file directly until its request body, response envelope, authentication, and runtime dependencies have been checked.

## 3. Standalone Vision Brain frontend contract

The Vision Brain repository's root `index.html` calls:

| Endpoint | Frontend request | Backend responsibility |
|---|---|---|
| `POST /api/submit` | `{ business, url }` | Website first-read / SEO inspection and optional lead persistence |
| `POST /api/chat` | `{ messages, context }` | Vision Brain conversation |
| `POST /api/fix` | `{ url }` | Restricted preview-branch metadata fix |
| `POST /api/agents/build` | Agent brief payload | Returns a blueprint; does not deploy or execute an agent |

The security-hardening branch and draft PR #7 add URL-fetch protections, bounded chat input, shared rate limiting, and preview-only guarded auto-fix. Keep that work isolated from the main Dominion application until its preview checks and UI/API contracts are verified.

**Auto-fix contract warning:** the public UI currently presents an auto-fix action based on the inspection response, but the hardened `api/fix.js` requires an administrator bearer token and remains disabled by default. The public browser code does not send that token. The public UI must therefore present auto-fix as unavailable/manual-review until a separately authenticated owner-only workflow is designed. Never put an admin token in browser code.

**Verified Vercel domain assignments (read-only):**
- Vercel project `mercysoul` is attached to `mercysoul-opal.vercel.app`.
- Vercel project `mercy-soul-brain-box` is attached to `mercysoul.vercel.app` and `mercy-soul-brain-box.vercel.app`.
- Vercel project `mercy-vision` is attached to `mercy-vision.vercel.app`.

The main `mercysoul` repository currently declares `mercysoul.vercel.app` as its canonical URL even though that domain is assigned to the BrainBox project. The BrainBox canonical URL matches its assigned domain. The main-site canonical/domain decision is tracked in [issue #167](https://github.com/kuyoung44/mercysoul/issues/167). Do not change domain assignments, canonical URLs, redirects, or DNS until the owner confirms which project should own the primary public identity.

## 4. Brand contract

Use the current approved Vision Brain tagline consistently:

**MercySoul Vision Brain — Where Imagination & Intelligence Meet.**

The main homepage, legacy public homepage, and main chat system prompt are aligned to this wording in this change. Product descriptions may still describe the creative-art offering, but must not replace the official brand tagline.

## 5. Database and security boundary

- Supabase migrations belong in `supabase/migrations/` in the main `mercysoul` repository.
- Do not copy production data, keys, or service-role credentials into staging.
- Production findings for `public.brief_verifications` and `public.creative_briefs` are tracked in [issue #165](https://github.com/kuyoung44/mercysoul/issues/165).
- Staging currently lacks those two tables; schema parity must be established from reviewed migrations/schema only before rehearsing their policy repair.
- No production database change is part of this alignment PR.

## 6. Deployment and release sequence

1. Review this source map and the exact Vercel route diff.
2. Run `npm ci` and `npm run check` in the main repository.
3. Verify a preview deployment for the exact branch commit.
4. Smoke-test the main homepage, `GET /api/health`, `POST /api/chat` (text-only), and the optional PDF path without using real customer data.
5. Verify the standalone Vision Brain application separately against its own preview and environment variables.
6. Reconcile the two Vercel domain assignments and canonical tags before any domain changes.
7. Review Supabase schema parity and issue #165 independently.
8. Require explicit owner approval before merging or changing production.

## 7. Evidence and limitations

- Main frontend: `index.html`, `public/index.html`.
- Main API gateway: `api/index.js`.
- Main chat handler: `api/chat.js`.
- Main route configuration: `vercel.json`.
- Main server routes: `server.js`.
- Vision Brain frontend/API: root `index.html`, `api/submit.js`, `api/chat.js`, `api/fix.js`, `api/agents/build.js`.
- Vision Brain security review: [draft PR #7](https://github.com/kuyoung44/MercySoulBrainBox/pull/7).

This document records source-level contracts. It does not claim that provider keys are configured, that every preview is deployable, that Supabase is fully aligned, or that any customer workflow has passed end-to-end testing.
