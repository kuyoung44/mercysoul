const { randomUUID, createHmac, timingSafeEqual } = require("node:crypto");

const CATALOG = {
  graphics: { name: "Digital graphics", totalNgn: 10000 },
  branding: { name: "Branding package", totalNgn: 25000 },
  landing: { name: "Landing page", totalNgn: 35000 },
  website: { name: "Business website", totalNgn: 75000 },
  assistant: { name: "AI assistant", totalNgn: 50000 },
  automation: { name: "Workflow automation", totalNgn: 50000 }
};

function send(res, status, data) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.end(JSON.stringify(data));
}
function clean(value, max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function validEmail(value) {
  return typeof value === "string" && value.length <= 180 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}
function configReady() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.PAYSTACK_SECRET_KEY);
}
async function supabase(path, options = {}) {
  const base = process.env.SUPABASE_URL.replace(/\/$/, "");
  return fetch(base + "/rest/v1/" + path, {
    ...options,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
}
async function paystack(path, options = {}) {
  return fetch("https://api.paystack.co" + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
}
function paymentReference() {
  return "MSD-" + randomUUID().replace(/-/g, "").toUpperCase();
}
function verifyWebhookSignature(rawBody, signature) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest();
  let received;
  try { received = Buffer.from(signature, "hex"); } catch { return false; }
  return received.length === expected.length && timingSafeEqual(received, expected);
}
function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
module.exports = { CATALOG, send, clean, validEmail, sameOrigin, configReady, supabase, paystack, paymentReference, verifyWebhookSignature, readRawBody };
