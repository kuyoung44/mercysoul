import { appendFile } from "node:fs/promises";

const base = "https://mercysoul.vercel.app";
const failures = [];
const warnings = [];
const checked = [];

async function get(url) {
  return fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
    headers: { "user-agent": "MercySoul-SEO-Monitor/1.0" }
  });
}
function hasMeta(html, key) {
  const tags = html.match(/<meta\\b[^>]*>/gi) || [];
  return tags.some(tag => {
    const name = tag.match(/\\b(?:name|property)\\s*=\\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const value = tag.match(/\\bcontent\\s*=\\s*["']([^"']+)["']/i)?.[1]?.trim();
    return name === key && Boolean(value);
  });
}

try {
  const robotsResponse = await get(base + "/robots.txt");
  if (!robotsResponse.ok) failures.push("robots.txt returned HTTP " + robotsResponse.status);
  const robots = await robotsResponse.text();
  if (!robots.includes(base + "/sitemap.xml")) failures.push("robots.txt does not reference the canonical sitemap URL");

  const sitemapResponse = await get(base + "/sitemap.xml");
  if (!sitemapResponse.ok) throw new Error("sitemap.xml returned HTTP " + sitemapResponse.status);
  const xml = await sitemapResponse.text();
  const urls = [...xml.matchAll(/<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi)].map(m => m[1]);
  if (!urls.length) throw new Error("No absolute URLs found in sitemap.xml");
  const unique = [...new Set(urls)];
  if (unique.length !== urls.length) warnings.push("Sitemap contains duplicate URL entries");
  if (!unique.includes(base + "/portfolio.html")) warnings.push("Official portfolio URL is not yet visible in the deployed sitemap (expected until the portfolio branch is published)");

  for (const url of unique) {
    let parsed;
    try { parsed = new URL(url); } catch { failures.push("Invalid sitemap URL: " + url); continue; }
    if (parsed.origin !== base) { warnings.push("External origin in sitemap: " + url); continue; }
    try {
      const response = await get(url);
      if (!response.ok) { failures.push(url + " returned HTTP " + response.status); continue; }
      const type = response.headers.get("content-type") || "";
      if (!type.includes("text/html")) { warnings.push(url + " returned non-HTML content-type: " + type); continue; }
      const html = await response.text();
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
      if (!title) warnings.push(url + " has no title tag");
      if (!hasMeta(html, "description")) warnings.push(url + " has no meta description");
      if (/<meta\b[^>]*name=['"]robots['"][^>]*content=['"][^'"]*noindex/i.test(html)) warnings.push(url + " is marked noindex");
      checked.push({ url, status: response.status, title: title || "(missing title)" });
    } catch (error) { failures.push(url + " fetch failed: " + error.message); }
  }
} catch (error) { failures.push(error.message); }

const lines = [
  "## MercySoul Dominion — scheduled SEO health check",
  "Checked pages: **" + checked.length + "**",
  "Warnings: **" + warnings.length + "**",
  "Failures: **" + failures.length + "**",
  "",
  ...(failures.length ? ["### Failures", ...failures.map(x => "- " + x), ""] : ["No blocking crawl/sitemap failures detected.", ""]),
  ...(warnings.length ? ["### Review items", ...warnings.map(x => "- " + x), ""] : []),
  "### URLs checked",
  ...checked.map(x => "- [" + x.title + "](" + x.url + ") — HTTP " + x.status)
];
const report = lines.join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, report + "\n");
if (failures.length) process.exitCode = 1;
