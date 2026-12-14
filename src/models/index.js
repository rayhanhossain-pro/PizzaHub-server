const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, trim: true },
  email: { type: String, lowercase: true, index: true },
  image: String,
  role: { type: String, enum: ["admin", "vendor", "customer"], default: "customer", index: true },
  isBlocked: { type: Boolean, default: false },
  businessName: { type: String, trim: true },
  subscriptionPlan: { type: String, enum: ["free", "premium"], default: "free" },
  subscriptionExpiresAt: Date
}, { timestamps: true, strict: false });
const menuSchema = new Schema({
  vendorId: { type: String, required: true, index: true },
  itemName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  location: { type: String, required: true, trim: true },
  images: { type: [String], required: true, validate: v => v.length > 0 },
  status: { type: String, enum: ["pending", "approved", "rejected", "inactive"], default: "pending", index: true },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
menuSchema.index({ itemName: "text", description: "text", category: "text", location: "text" });
const orderSchema = new Schema({
  itemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
  vendorId: { type: String, required: true, index: true },
  customerId: { type: String, required: true, index: true },
  deliveryDate: { type: Date, required: true },
  deliveryAddress: { type: String, required: true },
  message: { type: String, default: "" },
  status: { type: String, enum: ["pending", "accepted", "rejected", "cancelled"], default: "pending", index: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
orderSchema.index({ itemId: 1, customerId: 1, deliveryDate: 1, status: 1 });
const transactionSchema = new Schema({
  vendorId: { type: String, required: true, index: true },
  plan: { type: String, default: "premium" },
  amount: { type: Number, required: true },
  currency: { type: String, default: "usd" },
  stripeSessionId: { type: String, unique: true, sparse: true },
  stripeSubscriptionId: String,
  status: { type: String, enum: ["pending", "paid", "failed", "refunded", "expired"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || model("User", userSchema, "users"),
  MenuItem: mongoose.models.MenuItem || model("MenuItem", menuSchema, "menuItems"),
  Order: mongoose.models.Order || model("Order", orderSchema, "orders"),
  Transaction: mongoose.models.Transaction || model("Transaction", transactionSchema, "transactions")
};
