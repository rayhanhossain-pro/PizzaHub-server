const { User } = require("../models");
exports.me = async (req, res) => res.json({ success: true, data: req.user });
exports.updateProfile = async (req, res) => {
  const allowed = ["name", "image", "businessName"];
  const update = {};
  for (const key of allowed) if (req.body[key] !== undefined) update[key] = req.body[key];
  const user = await User.findByIdAndUpdate(req.user.id, { $set: update }, { new: true, runValidators: true }).lean();
  res.json({ success: true, data: user });
};
exports.listUsers = async (req, res) => {
  const { search = "", role } = req.query;
  const filter = {};
  if (role && ["admin", "vendor", "customer"].includes(role)) filter.role = role;
  if (search) filter.$or = [{ name: new RegExp(escapeRegex(search), "i") }, { email: new RegExp(escapeRegex(search), "i") }];
  const data = await User.find(filter).select("-__v").sort({ createdAt: -1 }).lean();
  res.json({ success: true, data });
};
exports.setBlocked = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  if (String(user._id) === req.user.id) return res.status(400).json({ success: false, message: "You cannot block yourself." });
  user.isBlocked = Boolean(req.body.isBlocked);
  await user.save();
  res.json({ success: true, data: { id: user.id, isBlocked: user.isBlocked } });
};
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
