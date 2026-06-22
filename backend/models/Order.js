const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  C_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  items: [
    {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
      It_name: { type: String, required: true },
      qty: { type: Number, required: true },
      price: { type: Number, required: true },
      offer: { type: Number, default: 0 },
      img: { type: String }, // optional
    },
  ],
  O_status: { type: String, default: "Pending" }, // Pending, In-Progress, Ready
  Time_in: { type: Date, default: Date.now },
  Time_out: { type: Date, default: null },
});

module.exports = mongoose.model("Order", orderSchema);
