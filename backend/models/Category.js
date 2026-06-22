// backend/models/Category.js
const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  // optional: description or metadata later
}, { timestamps: true });

module.exports = mongoose.model("Category", CategorySchema);
