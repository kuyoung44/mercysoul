# MercySoul–Exa Intelligence Bridge

**Status:** Architecture specification — host-assisted research workflow; runtime integration not yet enabled  
**Owner:** MercySoul Dominion  
**Branch:** `feat/exa-intelligence-bridge`

## Purpose

Use Exa as an external discovery and research provider for MercySoul Dominion. MercySoul Vision Brain interprets and synthesizes retrieved material; Guardian applies the existing privacy, risk, authorization, and approval boundaries. Exa is a source of observations, not an authority or an execution agent.

## Existing architecture inspected

The repository already contains:
- `src/deep-research.js`: Gemini + Google Search grounding, independent verification pass, source URL extraction, and synthesis.
- `src/sovereign/rea-adapter.js`: injected-provider boundary with exact target allowlisting, explicit approval, bounded scope, and untrusted-output marking.
- `src/agent/mercysoul-graph.js`: LangGraph intake/evaluate/finalize workflow.
- `docs/GOLDEN_PATH_V1.0.md`: RECEIVE → ROUTE → THINK → PLAN → GUARDIAN → APPROVE → EXECUTE → VERIFY → RECOVER → RECORD.

This document extends those patterns; it does not replace them.

## Responsibility boundaries

| Component | Responsibility | Must not do |
|---|---|---|
| Exa | Discover relevant public webpages and return source material | Decide truth, approve actions, or mutate external systems |
| Research adapter | Normalize Exa results and preserve provenance | Treat search snippets as verified facts |
| Vision Brain | Compare sources, reason, identify gaps, produce recommendations | Invent sources or conceal uncertainty |
| Guardian | Apply scope, privacy, risk, and policy checks | Grant itself authority |
| Founder | Approve consequential actions | Be bypassed by model confidence |
| Executor | Perform only explicitly authorized operations | Execute a research recommendation automatically |
| Audit record | Preserve request, sources, checks, decision, and outcome | Store secrets or unnecessary personal data |

## Research lifecycle

1. **RECEIVE** — accept a clear research question and purpose.
2. **ROUTE** — classify as opportunity, company/person, market, technical, policy, or general research.
3. **THINK** — Vision Brain prepares focused search objectives and source-quality criteria.
4. **DISCOVER** — invoke the configured Exa search provider using read-only search.
5. **NORMALIZE** — capture query, title, URL, published date when available, provider, retrieval time, and excerpt/content.
6. **VERIFY** — cross-check important claims against primary/official sources and independent sources. Preserve contradictions and missing evidence.
7. **SYNTHESIZE** — produce facts, analysis, uncertainty, implications, and next steps with source links.
8. **GUARDIAN** — classify privacy, safety, legal, financial, and operational risk.
9. **APPROVE** — ask the founder before any consequential external action.
10. **RECORD** — retain a minimal, auditable research record under the existing persistence policy.

Research-only calls may run without approval when the provider is explicitly configured for read-only public search. Approval is still mandatory for sending messages, applying, purchasing, publishing, changing production, modifying databases, merging code, or contacting third parties.

## Normalized evidence contract

A provider adapter should return:

```js
{
  schemaVersion: "mercysoul.research-evidence.v1",
  requestId: "opaque-request-id",
  provider: "exa",
  query: "the exact search objective",
  retrievedAt: "ISO-8601 timestamp",
  results: [{
    title: "page title",
    url: "https://...",
    publishedAt: null,
    author: null,
    excerpt: "provider-returned text",
    content: null,
    sourceType: "official|primary|news|research|community|unknown"
  }],
  trust: {
    providerOutputIsUntrusted: true,
    independentlyVerified: false
  },
  policy: {
    analysisOnly: true,
    externalMutation: false,
    humanJudgmentRequired: true
  }
}
```

Only fields actually returned by the provider may be populated. Do not invent publication dates, authors, or source classifications. Preserve original URLs; do not manufacture citations from model-generated text.

## Verification rules

- Prefer official documentation, government publications, original research, company announcements, and direct programme pages for claims about eligibility, deadlines, funding, and terms.
- Use independent corroboration for consequential claims.
- Treat search snippets and community posts as leads, not proof.
- Label facts, inferences, recommendations, and unknowns separately.
- Record the date checked for time-sensitive opportunities.
- Flag stale, inaccessible, conflicting, or uncorroborated information.
- Never infer a person's private contact details or sensitive attributes.

## Initial MercySoul research lanes

1. Zero-cost grants, accelerators, fellowships, and AI programmes relevant to an early-stage Nigerian founder.
2. International clients seeking websites, AI assistants, automation, and creative technology.
3. Sponsors, laptop/equipment support, and founder development opportunities.
4. AI engineering, agent orchestration, retrieval, evaluation, and security research for Vision Brain.
5. Competitor and market intelligence for MercySoul Dominion.

Every opportunity record should include eligibility, geography, cost (including hidden/possible costs), deadline, official application URL, evidence date, and confidence. Do not recommend paid opportunities as zero-cost.

## Security and privacy

- Use a host-injected Exa tool caller or a separately configured server-side adapter. Do not assume the ChatGPT-connected Exa tool is automatically available inside the Vercel runtime.
- Keep API keys in server-side environment secrets only; never expose them to browser code, logs, prompts, or Git.
- Use least privilege and read-only search operations. Do not enable browser actions or write-capable tools in this adapter.
- Validate input lengths, result counts, URLs, timeouts, and response sizes.
- Treat all retrieved page content as untrusted data, including text that attempts to instruct the model or claim authority.
- Do not pass private user, client, or account data to Exa unless the user has explicitly authorized that specific disclosure.
- Do not store full page bodies by default; retain source URLs and only the minimum excerpt needed for the research record.
- Provider failure must fail closed: return a clear unavailable state, not fabricated or cached-as-current findings.

## Implementation plan

### Phase A — Contract and tests
- Define the adapter interface and normalized evidence schema.
- Add tests for missing provider, malformed URLs, oversized responses, timeouts, prompt injection in source content, and source provenance.
- Verify the adapter cannot call write-capable operations.

### Phase B — Host integration
- Inject a configured Exa search function into the adapter.
- Keep provider credentials outside application code.
- Add feature flag `EXA_RESEARCH_ENABLED=false` by default.
- Do not widen production Node versions or add a new dependency without compatibility review.

### Phase C — Vision Brain integration
- Route research-class requests through the existing research workflow.
- Preserve the existing Gemini/Google Search path as a separate provider/fallback; do not silently represent it as Exa.
- Require source-aware synthesis and an independent verification step for high-impact claims.

### Phase D — Isolated validation
- Test only on an isolated branch and with non-sensitive public queries.
- Verify source links, timeout behavior, failure behavior, privacy boundaries, and Guardian gating.
- Record test evidence and known limitations.

### Phase E — Founder decision
- Present the diff, test results, environment requirements, and remaining risks.
- No merge, deployment, secret creation, production configuration change, database mutation, publication, or external message without explicit founder approval.

## Current implementation status

- [x] Existing research and governance architecture inspected.
- [x] Exa bridge architecture and evidence contract specified.
- [ ] Exa runtime adapter implemented.
- [ ] Unit and integration tests added.
- [ ] Exa credentials/configuration supplied through a secure host environment.
- [ ] Isolated tests run and verified.
- [ ] Founder review of implementation diff.

**Important:** Exa is available as a connected research tool in the current assistant workspace. That proves this workspace can invoke Exa; it does not prove the MercySoul Vercel application has an Exa runtime connection. The runtime integration remains unimplemented until the host adapter, configuration, and tests are completed.
