import test from "node:test";
import assert from "node:assert/strict";
import { buildProductHtml, escapeHtml } from "../../public/product-generators.js";

test("escapes user-controlled HTML", () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test("generates four distinct business deliverables", () => {
  for (const type of ["website", "proposal", "invoice", "campaign"]) {
    const html = buildProductHtml({type,business:"MercySoul",tagline:"Build with purpose",offer:"Websites and brand design",customer:"Client A",amount:"₦85,000",contact:"hello@example.com"});
    assert.match(html, /<!doctype html>/i);
    assert.match(html, /MercySoul/);
    assert.ok(html.length > 500);
  }
});

test("invoice clearly states it is not a receipt", () => {
  const html = buildProductHtml({type:"invoice",business:"MercySoul",offer:"Website"});
  assert.match(html, /NOT A PAYMENT RECEIPT/);
});

test("untrusted text is escaped in generated output", () => {
  const html = buildProductHtml({type:"website",business:"<script>bad</script>",offer:"<img src=x onerror=alert(1)>"});
  assert.doesNotMatch(html, /<script>bad<\/script>/);
  assert.match(html, /&lt;script&gt;bad&lt;\/script&gt;/);
});
