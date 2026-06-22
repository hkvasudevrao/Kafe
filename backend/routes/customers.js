// backend/routes/customers.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { C_fname, C_lname, C_email, C_password } = req.body;

    if (!C_email || !C_password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existing = await Customer.findOne({ C_email });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashed = await bcrypt.hash(C_password, 10);

    const newCustomer = new Customer({
      C_fname,
      C_lname,
      C_email,
      C_password: hashed,
    });

    await newCustomer.save();

    res.json({
      success: true,
      customer: {
        _id: newCustomer._id,
        C_fname: newCustomer.C_fname,
        C_lname: newCustomer.C_lname,
        C_email: newCustomer.C_email,
      },
    });
  } catch (err) {
    console.error("Register failed:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { C_email, C_password } = req.body;

    const customer = await Customer.findOne({ C_email });
    if (!customer) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(C_password, customer.C_password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Create token (optional)
    const token = jwt.sign({ id: customer._id }, process.env.JWT_SECRET || "secret", {
      expiresIn: "1d",
    });

    res.json({
      success: true,
      token,
      customer: {
        _id: customer._id,
        C_fname: customer.C_fname,
        C_lname: customer.C_lname,
        C_email: customer.C_email,
      },
    });
  } catch (err) {
    console.error("Login failed:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
