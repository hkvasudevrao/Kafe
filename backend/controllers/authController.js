const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.employeeLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Login attempt:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const employee = await Employee.findOne({ E_email: email.toLowerCase().trim() });
    if (!employee) {
      console.log("Employee not found:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    console.log("Employee found:", employee.E_email);
    console.log("Hashed password in DB:", employee.E_password);

    const isMatch = await bcrypt.compare(password, employee.E_password);
    console.log("Password match result:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: employee._id,
        role: employee.E_role,
        email: employee.E_email,
        name: employee.E_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    const io = req.app.get("io");
    if (employee.E_role === "staff") {
      io.emit("staff-online", employee.E_email);
    }

    res.json({
      success: true,
      token,
      employee: {
        id: employee._id,
        E_id: employee.E_id,
        name: employee.E_name,
        email: employee.E_email,
        role: employee.E_role,
        access: employee.E_access,
      },
    });
  } catch (err) {
    console.error("employeeLogin error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
