const { send, configReady, supabase, verifyWebhookSignature, readRawBody } = require("../server/_lib.cjs");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
  if (!configReady()) return send(res, 503, { error: "Webhook is not configured." });

  let rawBody;
  try { rawBody = await readRawBody(req); } catch { return send(res, 400, { error: "Could not read webhook payload." }); }
  const signature = req.headers["x-paystack-signature"] || "";
  if (!verifyWebhookSignature(rawBody, signature)) return send(res, 401, { error: "Invalid webhook signature." });

  let event;
  try { event = JSON.parse(rawBody); } catch { return send(res, 400, { error: "Invalid event payload." }); }
  if (event.event !== "charge.success") return send(res, 200, { received: true });

  const tx = event.data || {};
  const reference = String(tx.reference || "");
  if (!/^MSD-[A-F0-9]{32}$/.test(reference)) return send(res, 200, { received: true });

  const lookup = await supabase("mercysoul_orders?reference=eq." + encodeURIComponent(reference) + "&select=id,amount_kobo,status&limit=1");
  if (!lookup.ok) return send(res, 502, { error: "Order lookup failed." });
  const rows = await lookup.json().catch(() => []);
  const order = rows[0];
  if (!order) return send(res, 200, { received: true });
  if (order.status === "paid") return send(res, 200, { received: true });

  if (tx.status !== "success" || tx.currency !== "NGN" || Number(tx.amount) !== Number(order.amount_kobo)) {
    return send(res, 400, { error: "Transaction details do not match the order." });
  }

  const updated = await supabase("mercysoul_orders?id=eq." + encodeURIComponent(order.id) + "&status=eq.pending", {
    method: "PATCH", headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ status: "paid", paystack_transaction_id: String(tx.id), paid_at: new Date().toISOString() })
  });
  if (!updated.ok) return send(res, 502, { error: "Order update failed." });
  return send(res, 200, { received: true });
};

module.exports.config = { api: { bodyParser: false } };
