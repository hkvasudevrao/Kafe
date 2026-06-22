// backend/models/Item.js
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  It_no: { type: Number, unique: true },
  It_name: { type: String, required: true },
  Price: { type: Number, required: true },
  Images: [{ type: String }],            // Array of image URLs (relative, e.g. '/uploads/abc.jpg')
  FaceImage: { type: String },           // One of the images
  Offer: { type: Number, default: 0 },   // percentage number (e.g. 10 = 10%)
  Description: { type: String, default: "" },
  Stock: { type: Boolean, default: true },
  Category: { type: String, default: "" } // <-- NEW: category stored in the Item itself
}, { timestamps: true });

// Auto increment It_no on first save (simple approach without plugin)
itemSchema.pre("save", async function (next) {
  if (!this.isNew) return next();

  const lastItem = await this.constructor.findOne().sort({ It_no: -1 }).select("It_no");
  this.It_no = lastItem && lastItem.It_no ? lastItem.It_no + 1 : 1;
  next();
});

module.exports = mongoose.model("Item", itemSchema);
