const { MenuItem, User } = require("../models");
const { uploadToImgBB } = require("../services/image.service");

exports.list = async (req, res) => {
  const { search, category, location, sort, featured, page = 1, limit = 24 } = req.query;
  const filter = { status: "approved", isAvailable: true };
  if (category) filter.category = category;
  if (location) filter.location = new RegExp(escapeRegex(location), "i");
  if (search) filter.$text = { $search: search };
  const sortBy = sort === "price-asc" ? { price: 1 } : sort === "price-desc" ? { price: -1 } : { createdAt: -1 };
  const size = Math.min(Math.max(Number(limit) || 24, 1), 100);
  const data = await MenuItem.find(filter).sort(sortBy).skip((Math.max(Number(page) || 1, 1) - 1) * size).limit(size).lean();
  res.json({ success: true, data, pagination: { page: Number(page), limit: size } });
};
exports.featured = async (req, res) => {
  const data = await MenuItem.find({ status: "approved", isAvailable: true }).sort({ createdAt: -1 }).limit(6).lean();
  res.json({ success: true, data });
};
exports.getOne = async (req, res) => {
  const item = await MenuItem.findOne({ _id: req.params.id, status: "approved", isAvailable: true }).lean();
  if (!item) return res.status(404).json({ success: false, message: "Menu item not found." });
  res.json({ success: true, data: item });
};
exports.create = async (req, res) => {
  const { itemName, category, description, price, location } = req.body;
  if (!itemName || !category || !description || !location || !Number.isFinite(Number(price)) || Number(price) <= 0 || !req.files?.length) {
    return res.status(400).json({ success: false, message: "All fields and at least one image file are required." });
  }
  const vendor = await User.findById(req.user.id);
  const activeCount = await MenuItem.countDocuments({ vendorId: req.user.id, status: "approved", isAvailable: true });
  if (vendor.subscriptionPlan !== "premium" && activeCount >= 3) return res.status(403).json({ success: false, message: "Free plan allows up to 3 active approved items. Upgrade to Premium." });
  const images = await Promise.all(req.files.map(uploadToImgBB));
  const item = await MenuItem.create({ vendorId: req.user.id, itemName, category, description, price: Number(price), location, images, status: "pending" });
  res.status(201).json({ success: true, data: item });
};
exports.mine = async (req, res) => {
  const data = await MenuItem.find({ vendorId: req.user.id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
};
exports.update = async (req, res) => {
  const item = await MenuItem.findOne({ _id: req.params.id, vendorId: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: "Menu item not found." });
  for (const key of ["itemName", "category", "description", "price", "location", "isAvailable"]) {
    if (req.body[key] !== undefined) item[key] = key === "price" ? Number(req.body[key]) : req.body[key];
  }
  if (req.files?.length) item.images = await Promise.all(req.files.map(uploadToImgBB));
  await item.save();
  res.json({ success: true, data: item });
};
exports.remove = async (req, res) => {
  const item = await MenuItem.findOneAndDelete({ _id: req.params.id, vendorId: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: "Menu item not found." });
  res.json({ success: true, message: "Menu item deleted." });
};
exports.adminList = async (req, res) => res.json({ success: true, data: await MenuItem.find().sort({ createdAt: -1 }).lean() });
exports.adminUpdateStatus = async (req, res) => {
  if (!["pending", "approved", "rejected", "inactive"].includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid menu status." });
  const item = await MenuItem.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!item) return res.status(404).json({ success: false, message: "Menu item not found." });
  res.json({ success: true, data: item });
};
exports.adminDelete = async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Menu item not found." });
  res.json({ success: true, message: "Menu item deleted." });
};
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
