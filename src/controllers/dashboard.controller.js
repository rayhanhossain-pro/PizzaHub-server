const { User, MenuItem, Order, Transaction } = require("../models");
exports.vendor = async (req, res) => {
  const [totalMenuItems, activeMenuItems, pendingOrders, acceptedOrders, user] = await Promise.all([
    MenuItem.countDocuments({ vendorId: req.user.id }),
    MenuItem.countDocuments({ vendorId: req.user.id, status: "approved", isAvailable: true }),
    Order.countDocuments({ vendorId: req.user.id, status: "pending" }),
    Order.countDocuments({ vendorId: req.user.id, status: "accepted" }),
    User.findById(req.user.id).lean()
  ]);
  res.json({ success: true, data: { totalMenuItems, activeMenuItems, pendingOrders, acceptedOrders, subscriptionPlan: user.subscriptionPlan, freePlanLimit: 3 } });
};
exports.customer = async (req, res) => {
  const counts = await Order.aggregate([{ $match: { customerId: req.user.id } }, { $group: { _id: "$status", count: { $sum: 1 } } }]);
  res.json({ success: true, data: Object.fromEntries(counts.map(x => [x._id, x.count])) });
};
exports.admin = async (req, res) => {
  const [totalUsers, totalVendors, totalCustomers, totalMenuItems, pendingMenuItems, totalTransactions] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: "vendor" }), User.countDocuments({ role: "customer" }),
    MenuItem.countDocuments(), MenuItem.countDocuments({ status: "pending" }), Transaction.countDocuments()
  ]);
  res.json({ success: true, data: { totalUsers, totalVendors, totalCustomers, totalMenuItems, pendingMenuItems, totalTransactions } });
};
exports.transactions = async (req, res) => res.json({ success: true, data: await Transaction.find().populate("vendorId", "name email").sort({ createdAt: -1 }).lean() });
