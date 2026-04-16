const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { body } = require("express-validator");

const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();
const uploadsDirectory = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadsDirectory);
  },
  filename: (req, file, callback) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    callback(null, uniqueName);
  },
});

const upload = multer({ storage });

router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a valid number"),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Image is required" });
      }

      const product = new Product({
        name: req.body.name,
        price: Number(req.body.price),
        image: `/uploads/${req.file.filename}`,
        createdBy: req.user.id,
      });

      await product.save();

      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  }
);

router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .populate("createdBy", "email");

    res.json(products);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("createdBy", "email");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

module.exports = router;