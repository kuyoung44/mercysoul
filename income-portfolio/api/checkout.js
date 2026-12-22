const { CATALOG, send, clean, validEmail, sameOrigin, configReady, supabase, paystack, paymentReference } = require("../server/_lib.cjs");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
  if (!sameOrigin(req)) return send(res, 403, { error: "Request origin could not be verified." });
  if (!configReady()) return send(res, 503, { error: "Secure checkout is not configured yet. Please contact MercySoul to agree your project first." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return send(res, 400, { error: "Please provide valid checkout details." });

  const name = clean(body.name, 100);
  const email = clean(body.email, 180).toLowerCase();
  const serviceId = clean(body.serviceId, 40);
  const service = CATALOG[serviceId];
  if (name.length < 2 || !validEmail(email) || !service) {
    return send(res, 400, { error: "Please enter your name, a valid email and select an available service." });
  }

  const amountNgn = Math.round(service.totalNgn / 2);
  const amountKobo = amountNgn * 100;
  const reference = paymentReference();
  const inserted = await supabase("mercysoul_orders", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      reference, service_id: serviceId, service_name: service.name,
      customer_name: name, customer_email: email,
      amount_ngn: amountNgn, amount_kobo: amountKobo,
      currency: "NGN", status: "pending"
    })
  });
  if (!inserted.ok) return send(res, 502, { error: "We could not create your order. Please try again later." });
  const rows = await inserted.json().catch(() => []);
  const order = Array.isArray(rows) ? rows[0] : null;
  if (!order || !order.id) return send(res, 502, { error: "The order could not be confirmed. Please contact MercySoul." });

  const callbackUrl = new URL("/", "https://" + req.headers.host).toString();
  const initialized = await paystack("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email, amount: amountKobo, currency: "NGN", reference,
      callback_url: callbackUrl,
      metadata: { order_id: order.id, service_id: serviceId, customer_name: name }
    })
  });
  const result = await initialized.json().catch(() => ({}));
  if (!initialized.ok || !result.status || !result.data || !result.data.authorization_url) {
    await supabase("mercysoul_orders?id=eq." + encodeURIComponent(order.id), {
      method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status: "failed" })
    });
    return send(res, 502, { error: "The payment provider could not start checkout. Please try again or contact MercySoul." });
  }

  await supabase("mercysoul_orders?id=eq." + encodeURIComponent(order.id), {
    method: "PATCH", headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ paystack_access_code: result.data.access_code })
  });
  return send(res, 200, { authorization_url: result.data.authorization_url, reference });
};
