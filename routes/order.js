const express = require("express");
const router = express.Router();

const orderController = require("../controllers/order.js");
const { verify, verifyAdmin } = require("../middleware/auth.js");

router.post("/checkout", verify, orderController.createOrder);

router.get("/my-orders", verify, orderController.getOrders);

router.get("/all-orders", verify, verifyAdmin, orderController.getAllOrders);

module.exports = router;