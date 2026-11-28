// Razorpay → our server. Marks the job PAID even if the customer closed the tab.
const payment = require("../services/payment.service");
const env = require("../config/env");
const { markJobPaid } = require("./payment.controller");

exports.razorpayWebhook = async (req, res) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    console.error("WEBHOOK: RAZORPAY_WEBHOOK_SECRET not set");
    return res.status(503).json({ error: "Webhook not configured" });
  }
  if (!Buffer.isBuffer(req.body) || !payment.verifyWebhookSignature(req.body, req.get("x-razorpay-signature"))) {
    return res.status(400).json({ error: "Invalid signature" });
  }

  let event;
  try { event = JSON.parse(req.body.toString("utf8")); }
  catch { return res.status(400).json({ error: "Bad JSON" }); }

  if (event.event !== "payment.captured") return res.json({ ignored: true });

  const p = event?.payload?.payment?.entity;
  if (!p?.id || !p?.order_id) return res.json({ ignored: true });

  try {
    const r = await markJobPaid(p.order_id, p.id, { expectedPaise: p.amount });
    if (!["PAID", "ALREADY_PAID"].includes(r.status)) {
      // Money was captured but the job can't be paid (deleted, expired, wrong amount).
      // Check these in Razorpay and refund manually if needed.
      console.error("WEBHOOK ORPHAN PAYMENT:", { paymentId: p.id, orderId: p.order_id, result: r.status });
    }
    return res.json({ ok: true, result: r.status });   // 200 so Razorpay stops retrying
  } catch (err) {
    console.error("WEBHOOK ERROR:", err);
    return res.status(500).json({ error: "Webhook failed" });   // Razorpay will retry
  }
};