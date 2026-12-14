const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const allowRoles = require("../middleware/roles");
const upload = require("../middleware/upload");
const asyncHandler = require("../utils/asyncHandler");
const users = require("../controllers/user.controller");
const menu = require("../controllers/menu.controller");
const orders = require("../controllers/order.controller");
const payment = require("../controllers/payment.controller");
const dashboard = require("../controllers/dashboard.controller");

const router = express.Router();
router.get("/health", (req, res) => res.json({ success: true, message: "PizzaHub API is running." }));
router.get("/users/me", verifyToken, asyncHandler(users.me));
router.patch("/users/profile", verifyToken, asyncHandler(users.updateProfile));
router.get("/users", verifyToken, allowRoles("admin"), asyncHandler(users.listUsers));
router.patch("/users/:id/block", verifyToken, allowRoles("admin"), asyncHandler(users.setBlocked));

router.get("/menu", asyncHandler(menu.list));
router.get("/menu/featured", asyncHandler(menu.featured));
router.get("/menu/mine", verifyToken, allowRoles("vendor"), asyncHandler(menu.mine));
router.get("/menu/:id", asyncHandler(menu.getOne));
router.post("/menu", verifyToken, allowRoles("vendor"), upload.array("images", 5), asyncHandler(menu.create));
router.patch("/menu/:id", verifyToken, allowRoles("vendor"), upload.array("images", 5), asyncHandler(menu.update));
router.delete("/menu/:id", verifyToken, allowRoles("vendor"), asyncHandler(menu.remove));
router.get("/admin/menu", verifyToken, allowRoles("admin"), asyncHandler(menu.adminList));
router.patch("/admin/menu/:id/status", verifyToken, allowRoles("admin"), asyncHandler(menu.adminUpdateStatus));
router.delete("/admin/menu/:id", verifyToken, allowRoles("admin"), asyncHandler(menu.adminDelete));

router.post("/orders", verifyToken, allowRoles("customer"), asyncHandler(orders.create));
router.get("/orders/customer", verifyToken, allowRoles("customer"), asyncHandler(orders.customerOrders));
router.get("/orders/vendor", verifyToken, allowRoles("vendor"), asyncHandler(orders.vendorOrders));
router.get("/orders/stats", verifyToken, asyncHandler(orders.stats));
router.get("/orders/:id", verifyToken, asyncHandler(orders.details));
router.patch("/orders/:id/cancel", verifyToken, allowRoles("customer"), asyncHandler(orders.cancel));
router.patch("/orders/:id/respond", verifyToken, allowRoles("vendor"), asyncHandler(orders.respond));

router.get("/dashboard/vendor", verifyToken, allowRoles("vendor"), asyncHandler(dashboard.vendor));
router.get("/dashboard/customer", verifyToken, allowRoles("customer"), asyncHandler(dashboard.customer));
router.get("/dashboard/admin", verifyToken, allowRoles("admin"), asyncHandler(dashboard.admin));
router.get("/admin/transactions", verifyToken, allowRoles("admin"), asyncHandler(dashboard.transactions));

router.post("/payments/checkout", verifyToken, allowRoles("vendor"), asyncHandler(payment.createCheckout));
module.exports = router;
