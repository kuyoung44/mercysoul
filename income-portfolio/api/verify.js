const { send, configReady, supabase, paystack } = require("../server/_lib.cjs");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed." });
  if (!configReady()) return send(res, 503, { error: "Payment verification is not configured." });
  const reference = typeof req.query.reference === "string" ? req.query.reference : "";
  if (!/^MSD-[A-F0-9]{32}$/.test(reference)) return send(res, 400, { error: "Invalid payment reference." });

  const lookup = await supabase("mercysoul_orders?reference=eq." + encodeURIComponent(reference) + "&select=id,amount_kobo,status&limit=1");
  if (!lookup.ok) return send(res, 502, { error: "We could not look up this order." });
  const rows = await lookup.json().catch(() => []);
  const order = rows[0];
  if (!order) return send(res, 404, { error: "No order matches this payment reference." });
  if (order.status === "paid") return send(res, 200, { status: "paid", reference });

  const verified = await paystack("/transaction/verify/" + encodeURIComponent(reference));
  const result = await verified.json().catch(() => ({}));
  const tx = result.data;
  if (!verified.ok || !result.status || tx?.status !== "success" || tx?.currency !== "NGN" || Number(tx?.amount) !== Number(order.amount_kobo)) {
    return send(res, 202, { status: "pending", error: "Payment has not been verified as successful. If you were charged, contact MercySoul with your reference." });
  }

  const updated = await supabase("mercysoul_orders?id=eq." + encodeURIComponent(order.id) + "&status=eq.pending", {
    method: "PATCH", headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ status: "paid", paystack_transaction_id: String(tx.id), paid_at: new Date().toISOString() })
  });
  if (!updated.ok) return send(res, 502, { error: "Payment was verified but the order record could not be updated. Contact MercySoul with your reference." });
  return send(res, 200, { status: "paid", reference });
};
