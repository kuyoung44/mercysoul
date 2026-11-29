# Awise of Oyan Land — Search Discovery Implementation Update

**Prepared by:** MercySoul Dominion  
**Date:** 2026-11-29  
**Official URL:** https://awise-of-oyan-land-mercy-soul.vercel.app/

## Completed and verified

- Published updated production deployment: `dpl_FoYWLddqV1T3aVgBPCXSXwCZ989u` — Vercel state `READY`.
- Live homepage returned HTTP 200 in a fresh crawl.
- Page title and meta description are present.
- Added canonical URL and `index,follow,max-image-preview:large` robots directive.
- Added Open Graph and Twitter sharing metadata.
- Added Schema.org `WebSite` and `WebPage` structured data with a minimal Person entity using only the public identity label and user-confirmed title. No personal name, lineage, career, or unsupported claims were added.
- Published `/robots.txt` (HTTP 200), allowing ordinary crawlers and pointing to the sitemap.
- Published `/sitemap.xml` (HTTP 200), containing the canonical homepage URL.
- Verified production deployment and the three public URLs using fresh page fetches.
- Corrected Vercel deployment file paths after an initial mis-scoped deployment temporarily produced 404s; final production deployment is READY and homepage/robots/sitemap were rechecked successfully.

## Search-engine account status

### Google Search Console
The connected GSC Wizard account currently has only these properties:
- `sc-domain:mercysoul.vercel.app` — not verified for the connected account.
- `sc-domain:president-ayo-llc.vercel.app` — not verified for the connected account.

Neither property covers `awise-of-oyan-land-mercy-soul.vercel.app`. The Awise site property is not connected, so sitemap submission and URL inspection cannot be performed yet. No Google submission is claimed.

### Bing Webmaster Tools / IndexNow
Bing Webmaster Tools is not configured in the connected GSC Wizard account (no Bing API key). IndexNow requires a configured property, an API key, and a published key file. No Bing/IndexNow submission is claimed.

## One required owner action

Open Google Search Console and add this exact URL-prefix property:
`https://awise-of-oyan-land-mercy-soul.vercel.app/`

Choose HTML tag verification and provide the generated `google-site-verification` meta tag to MercySoul Dominion. The tag can then be added to the homepage and redeployed; after Google confirms ownership, submit:
`https://awise-of-oyan-land-mercy-soul.vercel.app/sitemap.xml`

For Bing, add the same URL in Bing Webmaster Tools and complete its HTML meta-tag verification or import a verified Google Search Console property. Then configure Bing API access/IndexNow.

## Indexing reality

Public search research still returned no exact indexed result for the Awise site at the time of the final check. A successful page crawl, HTTP 200, sitemap publication, or accepted submission is not proof of indexing. Search engines determine when pages appear and where they rank.

## Integrity and attribution

The site remains explicit that the personal biography, family lineage, and detailed title history require verification and approval. Oyan town history sources are not evidence about this individual. The Ifẹ̀ artwork is described as cultural illustration, not Awise's portrait.
