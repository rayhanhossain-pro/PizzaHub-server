const { Order, MenuItem } = require("../models");
exports.create = async (req, res) => {
  const { itemId, deliveryDate, deliveryAddress, message = "" } = req.body;
  const item = await MenuItem.findOne({ _id: itemId, status: "approved", isAvailable: true });
  if (!item) return res.status(404).json({ success: false, message: "Available menu item not found." });
  if (item.vendorId === req.user.id) return res.status(403).json({ success: false, message: "You cannot order your own item." });
  if (!deliveryDate || !deliveryAddress) return res.status(400).json({ success: false, message: "Delivery date and address are required." });
  const day = new Date(deliveryDate);
  if (Number.isNaN(day.getTime()) || day < new Date(new Date().toDateString())) return res.status(400).json({ success: false, message: "Choose a valid future delivery date." });
  const duplicate = await Order.findOne({ itemId, customerId: req.user.id, deliveryDate: { $gte: new Date(day.setHours(0,0,0,0)), $lt: new Date(day.setHours(23,59,59,999)) }, status: { $in: ["pending", "accepted"] } });
  if (duplicate) return res.status(409).json({ success: false, message: "An active order already exists for this item and date." });
  const order = await Order.create({ itemId, vendorId: item.vendorId, customerId: req.user.id, deliveryDate, deliveryAddress, message });
  res.status(201).json({ success: true, data: order });
};
exports.customerOrders = async (req, res) => res.json({ success: true, data: await Order.find({ customerId: req.user.id }).populate("itemId").sort({ createdAt: -1 }).lean() });
exports.vendorOrders = async (req, res) => res.json({ success: true, data: await Order.find({ vendorId: req.user.id }).populate("itemId").sort({ createdAt: -1 }).lean() });
exports.details = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("itemId").lean();
  if (!order) return res.status(404).json({ success: false, message: "Order not found." });
  if (![order.customerId, order.vendorId, req.user.role === "admin" ? req.user.id : null].includes(req.user.id)) return res.status(403).json({ success: false, message: "Access denied." });
  res.json({ success: true, data: order });
};
exports.cancel = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, customerId: req.user.id, status: "pending" });
  if (!order) return res.status(404).json({ success: false, message: "Pending order not found." });
  order.status = "cancelled"; await order.save();
  res.json({ success: true, data: order });
};
exports.respond = async (req, res) => {
  if (!["accepted", "rejected"].includes(req.body.status)) return res.status(400).json({ success: false, message: "Status must be accepted or rejected." });
  const order = await Order.findOne({ _id: req.params.id, vendorId: req.user.id, status: "pending" });
  if (!order) return res.status(404).json({ success: false, message: "Pending order not found." });
  order.status = req.body.status; await order.save();
  res.json({ success: true, data: order });
};
exports.stats = async (req, res) => {
  const match = req.user.role === "vendor" ? { vendorId: req.user.id } : { customerId: req.user.id };
  const counts = await Order.aggregate([{ $match: match }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
  res.json({ success: true, data: Object.fromEntries(counts.map(x => [x._id, x.count])) });
};
