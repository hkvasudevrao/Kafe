const express = require("express");
const bcrypt = require("bcryptjs");
const Employee = require("../models/Employee");

const router = express.Router();

// 1. Check if API is alive
router.get("/ping", (req, res) => {
  res.json({ message: "API is alive" });
});

// 2. Check DB connectivity - get all employees
router.get("/employees", async (req, res) => {
  try {
    const employees = await Employee.find().select("-E_password");
    res.json({ success: true, count: employees.length, employees });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Test single employee by email
router.get("/employees/:email", async (req, res) => {
  try {
    const emp = await Employee.findOne({ E_email: req.params.email.toLowerCase() });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    const empData = emp.toObject();
    delete empData.E_password;

    res.json({ success: true, employee: empData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Test login manually with detailed debugging
router.post("/test-login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Test login attempt:", email, password);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const emp = await Employee.findOne({ E_email: email.toLowerCase() });
    if (!emp) {
      console.log("Employee not found");
      return res.status(404).json({ message: "Employee not found" });
    }

    console.log("Found employee:", emp.E_email);
    console.log("Hashed password in DB:", emp.E_password);

    if (!emp.E_password) {
      return res.status(500).json({ error: "No password found in DB for this employee" });
    }

    const isMatch = await bcrypt.compare(password, emp.E_password);
    console.log("Password match result:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    res.json({
      success: true,
      message: "Login successful",
      employee: {
        id: emp._id,
        E_id: emp.E_id,
        name: emp.E_name,
        email: emp.E_email,
        role: emp.E_role,
      },
    });
  } catch (err) {
    console.error("Error in test login:", err);
    res.status(500).json({ error: err.message });
  }
});

// 5. Create test employee for debugging
router.post("/create-test-employee", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const lastEmp = await Employee.findOne().sort({ E_id: -1 });
    const newId = lastEmp ? lastEmp.E_id + 1 : 1;

    const newEmployee = new Employee({
      E_id: newId,
      E_name: name,
      E_email: email.toLowerCase(),
      E_password: hashedPassword,
      E_role: role || "staff",
    });

    await newEmployee.save();

    res.json({
      success: true,
      message: "Test employee created",
      employee: {
        id: newEmployee._id,
        E_id: newEmployee.E_id,
        name: newEmployee.E_name,
        email: newEmployee.E_email,
        role: newEmployee.E_role,
      },
    });
  } catch (err) {
    console.error("Error creating test employee:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
