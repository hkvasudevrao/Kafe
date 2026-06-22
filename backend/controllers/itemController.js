// backend/controllers/itemController.js
const path = require("path");
const fs = require("fs");
const Item = require("../models/Item");

/**
 * Add new item
 * POST /api/items
 */
exports.addItem = async (req, res) => {
  try {
    const newItem = new Item(req.body);
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    console.error("Error adding item:", err);
    res.status(500).json({ message: "Error adding item", error: err.message });
  }
};

/**
 * Get all items
 * GET /api/items
 */
exports.getItems = async (req, res) => {
  try {
    const items = await Item.find().sort({ It_no: 1 });
    res.json(items);
  } catch (err) {
    console.error("Error fetching items:", err);
    res.status(500).json({ message: "Error fetching items" });
  }
};

/**
 * Get single item by ID
 * GET /api/items/:id
 */
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    console.error("Error fetching item:", err);
    res.status(500).json({ message: "Error fetching item", error: err.message });
  }
};

/**
 * Update item
 * PUT /api/items/:id
 */
exports.updateItem = async (req, res) => {
  try {
    // Only allow fields you expect (sanitise)
    const updates = {};
    const fields = ["It_name", "Price", "Offer", "Description", "Stock", "FaceImage", "Images", "Category"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const updated = await Item.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) return res.status(404).json({ message: "Item not found" });
    res.json(updated);
  } catch (err) {
    console.error("Error updating item:", err);
    res.status(500).json({ message: "Error updating item", error: err.message });
  }
};

/**
 * Delete item
 * DELETE /api/items/:id
 */
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    // Optionally delete image files from disk (safe check)
    if (Array.isArray(item.Images)) {
      item.Images.forEach((imgPath) => {
        try {
          const filePath = path.join(__dirname, "..", imgPath);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (e) {
          /* ignore file deletion errors */
        }
      });
    }

    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted" });
  } catch (err) {
    console.error("Error deleting item:", err);
    res.status(500).json({ message: "Error deleting item", error: err.message });
  }
};

/**
 * Upload image for item
 * POST /api/items/upload/:id
 * (expects multipart/form-data, file field name: "image")
 */
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    // Save relative url
    const imageUrl = `/uploads/${req.file.filename}`;

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.Images = item.Images || [];
    item.Images.push(imageUrl);

    // If no FaceImage present, set this as FaceImage
    if (!item.FaceImage) item.FaceImage = imageUrl;

    await item.save();
    res.json(item);
  } catch (err) {
    console.error("Error uploading image:", err);
    res.status(500).json({ message: "Error uploading image", error: err.message });
  }
};

/**
 * Toggle stock status
 * PUT /api/items/:id/toggle-stock
 */
exports.toggleStock = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.Stock = !item.Stock;
    await item.save();
    res.json(item);
  } catch (err) {
    console.error("Error toggling stock:", err);
    res.status(500).json({ message: "Error toggling stock", error: err.message });
  }
};

/**
 * Get distinct categories (optional endpoint)
 * GET /api/items/categories
 */
exports.getCategories = async (req, res) => {
  try {
    const cats = await Item.distinct("Category", { Category: { $ne: "" } });
    // sort alphabetically
    cats.sort((a, b) => a.localeCompare(b));
    res.json(cats);
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ message: "Error fetching categories", error: err.message });
  }
};
