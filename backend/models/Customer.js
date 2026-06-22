// backend/models/Customer.js
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({
  C_fname: { type: String, required: true },
  C_lname: { type: String, required: true },
  C_email: { type: String, required: true, unique: true },
  C_password: { type: String, required: true },
});

module.exports = mongoose.model("Customer", customerSchema);
