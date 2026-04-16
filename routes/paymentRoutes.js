const express = require("express");
const { body } = require("express-validator");

const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  [body("amount").isFloat({ min: 0.01 }).withMessage("Amount must be greater than 0")],
  validateRequest,
  async (req, res) => {
    const amount = Number(req.body.amount);

    res.json({
      status: "success",
      paymentId: `pay_${Date.now()}`,
      amount,
      currency: req.body.currency || "USD",
      message: "Mock payment processed successfully",
    });
  }
);

module.exports = router;