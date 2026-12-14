const { Transaction, User } = require("../models");
const { stripeClient } = require("../services/stripe.service");
exports.createCheckout = async (req, res) => {
  if (!process.env.STRIPE_PREMIUM_PRICE_ID) return res.status(503).json({ success: false, message: "Premium Stripe price is not configured." });
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: process.env.STRIPE_PREMIUM_PRICE_ID, quantity: 1 }],
    success_url: process.env.STRIPE_SUCCESS_URL,
    cancel_url: process.env.STRIPE_CANCEL_URL,
    client_reference_id: req.user.id,
    metadata: { vendorId: req.user.id, plan: "premium" }
  });
  await Transaction.create({ vendorId: req.user.id, plan: "premium", amount: 0, currency: "usd", stripeSessionId: session.id, status: "pending" });
  res.json({ success: true, url: session.url });
};
exports.webhook = async (req, res) => {
  const stripe = stripeClient();
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const vendorId = session.metadata?.vendorId || session.client_reference_id;
    if (vendorId && session.mode === "subscription") {
      await Transaction.findOneAndUpdate({ stripeSessionId: session.id }, { status: "paid", amount: (session.amount_total || 0) / 100, currency: session.currency || "usd", stripeSubscriptionId: session.subscription || null }, { upsert: true, new: true, setDefaultsOnInsert: true });
      await User.findByIdAndUpdate(vendorId, { subscriptionPlan: "premium", subscriptionExpiresAt: null });
    }
  }
  if (event.type === "customer.subscription.deleted") {
    const subId = event.data.object.id;
    const tx = await Transaction.findOne({ stripeSubscriptionId: subId });
    if (tx) await User.findByIdAndUpdate(tx.vendorId, { subscriptionPlan: "free", subscriptionExpiresAt: new Date() });
  }
  res.json({ received: true });
};
