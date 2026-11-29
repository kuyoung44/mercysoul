# Awise of Oyan Land — Search Discovery Audit

**Prepared by:** MercySoul Dominion Research Workflow  
**Audit date:** 2026-11-29  
**Target URL:** https://awise-of-oyan-land-mercy-soul.vercel.app/  
**Public identity supplied for this project:** Awise of Oyan Land  
**Title status:** Aláṣẹ Ìkejì Òṣà — confirmed by the site owner/user; not independently corroborated in the public sources found during this audit.

## Executive result

The official website is live and returned HTTP 200 to a fresh Firecrawl scrape. The page exposes crawlable HTML text, a descriptive title, a meta description, and useful links. However, a public search for the exact name/domain did not return the official site. The audit also found that both `/robots.txt` and `/sitemap.xml` currently return Vercel 404 pages.

**Status:** Website live; crawlable homepage confirmed; Google/Bing indexing not confirmed; search-engine submission not completed.

## Verified observations

1. Fresh scrape of the homepage succeeded (HTTP 200) on 2026-11-29.
2. Page title: `Awise of Oyan Land | Aláṣẹ Ìkejì Òṣà`.
3. Meta description: `Awise of Oyan Land — Aláṣẹ Ìkejì Òṣà. Yoruba wisdom and Oyan heritage.`
4. Main content identifies the requested public identity and describes Oyan/Yoruba heritage. It explicitly says biographical, lineage, and title history will be added only when verified and approved.
5. The site clearly labels the Ifẹ̀ artwork as cultural illustration, not Awise's portrait and not an object claimed to originate in Oyan.
6. The site distinguishes traditional proverbs from Awise's own quotations.
7. The WhatsApp contact link is present on the page.
8. Fresh requests to `/robots.txt` and `/sitemap.xml` each returned HTTP 404.
9. Exa search for the exact phrase and site restriction returned no matching indexed result at audit time.

## Public-source discovery

Search surfaced pages about Oyan town and Yoruba heritage, including:
- Osun State Government: https://www.osunstate.gov.ng/2014/06/osun-set-increase-apiary/
- Yoruba Library — Oriki Ilu Oyan: https://www.yorubalibrary.com/culture/oriki_yoruba/oriki_for_towns/07/oriki_oyan.html
- Oyan town overview: https://en.wikipedia.org/wiki/Oyan_(town)
- Oyan history article: https://ipilese.com/yo/read/22-towns-deep/towns-oyan-full-history

These sources concern Oyan town, not the individual Awise. They must not be used as proof of his biography, lineage, or title. A separate result about the title Aláṣẹ Ìkejì Òṣà and another traditional ruler must not be conflated with this person.

## Required next steps

1. Add a valid `robots.txt` that permits ordinary search crawlers and points to the XML sitemap.
2. Add a valid `sitemap.xml` with the canonical homepage URL and accurate last-modified date.
3. Add canonical URL, Open Graph metadata, and JSON-LD `Person` / `WebSite` structured data using only confirmed, consented facts. Do not invent a personal name, biography, office, lineage, awards, or authority.
4. Confirm the live page remains accessible to unauthenticated visitors and returns HTTP 200.
5. Verify domain ownership in Google Search Console and Bing Webmaster Tools, then submit the sitemap and request indexing. These actions require the site/domain owner's account access.
6. Recheck exact-name searches periodically and report actual indexed results, not just crawler fetches.

## Important distinction

A Firecrawl scrape or internal research index is not Google or Bing indexing. A sitemap and indexing request can invite discovery but cannot guarantee immediate indexing or a search-result position.

## Evidence boundaries

- No claim is made that Awise has been independently identified from public records.
- The title is recorded as user-confirmed for this site, not independently authenticated by this audit.
- No Google Search Console or Bing Webmaster submission was made.
- No production website files or deployments were changed by this audit.
