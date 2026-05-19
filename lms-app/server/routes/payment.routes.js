const express = require("express");
const {
  createPaymentIntent,
  stripeWebhook,
  getPaymentHistory,
} = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Webhook: raw body is handled in server.js before this route
router.post("/webhook", stripeWebhook);
router.post("/create-intent", protect, createPaymentIntent);
router.get("/history", protect, getPaymentHistory);

module.exports = router;
