const Customer = require("../models/Customer");
const bcrypt = require("bcryptjs"); // use bcryptjs for consistency
const jwt = require("jsonwebtoken");

const PASSWORD_REGEX = /^(?=.*[0-9].*[0-9])(?=.*[!@#$%^&*]).{8,}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

exports.register = async (req, res) => {
  try {
    const { C_fname, C_lname, C_email, C_password } = req.body;
    if (!C_fname || !C_lname || !C_email || !C_password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!EMAIL_REGEX.test(C_email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }
    if (!PASSWORD_REGEX.test(C_password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters, include 2 numbers and 1 special character",
      });
    }

    const existing = await Customer.findOne({ C_email });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(C_password, 10);

    const newCustomer = new Customer({
      C_fname,
      C_lname,
      C_email,
      C_password: hashedPassword,
    });

    await newCustomer.save();

    res.status(201).json({
      message: "Customer registered successfully",
      customer: {
        id: newCustomer._id,
        C_fname: newCustomer.C_fname,
        C_lname: newCustomer.C_lname,
        C_email: newCustomer.C_email,
      },
    });
  } catch (error) {
    console.error("Customer register error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { C_email, C_password } = req.body;
    if (!C_email || !C_password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const customer = await Customer.findOne({ C_email });
    if (!customer) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(C_password, customer.C_password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: customer._id,
        C_fname: customer.C_fname,
        C_lname: customer.C_lname,
        C_email: customer.C_email,
      },
      process.env.JWT_SECRET || "secretkey",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      customer: {
        id: customer._id,
        C_fname: customer.C_fname,
        C_lname: customer.C_lname,
        C_email: customer.C_email,
      },
    });
  } catch (error) {
    console.error("Customer login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.me = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const customer = await Customer.findById(req.user.id).select("-C_password");
    if (!customer) return res.status(404).json({ message: "Not found" });

    res.json({ customer });
  } catch (error) {
    console.error("Customer me error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
