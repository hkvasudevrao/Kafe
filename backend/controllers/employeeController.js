const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const loginEmployee = async (req, res) => {
  const { Emp_email, Emp_password } = req.body;
  try {
    const employee = await Employee.findOne({ Emp_email });
    if (!employee) return res.status(400).json({ message: "Invalid email" });

    const isMatch = await bcrypt.compare(Emp_password, employee.Emp_password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: employee._id, role: employee.Emp_role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ message: "Login successful", token, employee });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { loginEmployee };
