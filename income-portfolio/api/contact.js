const { send, clean, validEmail, sameOrigin, configReady, supabase } = require("../server/_lib.cjs");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Request origin could not be verified." });
  if (!configReady()) return send(res, 503, { error: "The enquiry service is not configured yet. Please contact MercySoul directly." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return send(res, 400, { error: "Please provide valid enquiry details." });
  if (clean(body.website, 200)) return send(res, 200, { received: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 180).toLowerCase();
  const company = clean(body.company, 120);
  const service = clean(body.service, 80);
  const budget = clean(body.budget, 80);
  const message = clean(body.message, 3000);
  if (name.length < 2 || !validEmail(email) || service.length < 2 || message.length < 10) {
    return send(res, 400, { error: "Please complete your name, valid email, service and project message." });
  }

  const saved = await supabase("mercysoul_leads", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ name, email, company: company || null, service_interest: service, budget: budget || null, message })
  });
  if (!saved.ok) return send(res, 502, { error: "We could not save your enquiry. Please try again later." });
  return send(res, 201, { received: true });
};
