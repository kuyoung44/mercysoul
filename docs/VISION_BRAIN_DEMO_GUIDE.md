# MercySoul Vision Brain — Public Demo Guide

## Demo URL
After the file is merged and the static asset is served by the website deployment, the intended URL is:

`https://mercysoul.vercel.app/vision-brain-demo.html`

This URL is a target, not a live-verified deployment claim.

## What visitors can do
- Try sample prompts or enter a non-sensitive goal.
- See a deterministic intent category, structured plan, governance note, and suggested next step.
- Review source links for the Vision Brain agent, model router, and governance engine.
- Navigate to the MercySoul Dominion organization, website, and founder ORCID.

## Honest operating mode
The first public preview is a **deterministic browser-side simulation**. It does not call a model provider, send prompt data to a server, store prompts, or execute external actions. The page labels this clearly. It is suitable for demonstrating the interaction concept and governance posture, not model quality or production readiness.

## Current source evidence
- `src/vision-brain/async-agent.js` contains a server-side OpenAI Responses API turn and a narrowly scoped `get_mercy_soul_status` tool path.
- `src/ai/model-router.js` selects configured model identifiers by task class; it does not call providers or execute tools.
- `src/dominion-governance-engine.js` evaluates proposals and requires scoped approval for mutations; its status reports no installed execution adapter and no durable audit configuration.

These components are not all wired together by this static demo. A future live-model demo must be implemented behind a server-side API route, use server-only credentials, apply bounded input validation and rate limiting, and be tested against the deployed commit. It must remain response-only unless a separately reviewed and explicitly approved execution design is introduced.

## Verification checklist
- [ ] Review the page on a phone and desktop.
- [ ] Confirm sample prompts populate the input.
- [ ] Confirm blank input produces no result.
- [ ] Confirm outputs are labeled as demo output.
- [ ] Confirm no network requests are made by the page.
- [ ] Confirm no prompt persistence or browser storage is used.
- [ ] Merge only after review.
- [ ] Verify the deployed URL and source commit before sharing it as live.

## Reviewer and partner links
- Source repository: https://github.com/kuyoung44/mercysoul
- Organization: https://github.com/MercySoul-Dominion
- Founder ORCID: https://orcid.org/0009-0008-2085-4173
