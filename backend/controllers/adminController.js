const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1h',
    });
};

// @desc    Auth admin & get token
// @route   POST /api/admin/login
// @access  Public
const loginAdmin = async (req, res) => {
    const { username, password } = req.body;

    try {
        const admin = await Admin.findOne({ username });

        if (admin && (await bcrypt.compare(password, admin.password))) {
            const token = generateToken(admin._id);
            res.status(200).json({
                _id: admin._id,
                username: admin.username,
                token,
            });
        } else {
            res.status(401).json({ message: 'Invalid username or password' });
        }
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get all employees (for admin dashboard)
const Employee = require('../models/Employee');
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().select('-Emp_password');
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Add new employee
const addEmployee = async (req, res) => {
    try {
        // Use frontend fields directly
        const body = req.body;
        const empData = {
            E_id: body.E_id || Date.now().toString(),
            Emp_fname: body.Emp_fname,
            Emp_lname: body.Emp_lname || '',
            Emp_email: body.Emp_email,
            Emp_password: body.Emp_password,
            is_admin: body.is_admin || false,
            E_access: body.E_access !== undefined ? body.E_access : true,
        };
        const emp = new Employee(empData);
        await emp.save();
        res.status(201).json(emp);
    } catch (err) {
        console.error('Add Employee Error:', err);
        res.status(400).json({ error: err.message });
    }
};

// Update employee
const updateEmployee = async (req, res) => {
    try {
        const body = req.body;
    const empData = {};
    if (body.Emp_fname !== undefined) empData.Emp_fname = body.Emp_fname;
    if (body.Emp_lname !== undefined) empData.Emp_lname = body.Emp_lname;
    if (body.Emp_email !== undefined) empData.Emp_email = body.Emp_email;
    if (body.Emp_password) empData.Emp_password = body.Emp_password;
    if (body.is_admin !== undefined) empData.is_admin = body.is_admin;
    if (body.E_id !== undefined) empData.E_id = body.E_id;
    if (body.E_access !== undefined) empData.E_access = body.E_access;
        const emp = await Employee.findByIdAndUpdate(req.params.id, empData, { new: true });
        if (!emp) return res.status(404).json({ error: 'Employee not found' });
        res.json(emp);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Delete employee
const deleteEmployee = async (req, res) => {
    try {
        const emp = await Employee.findByIdAndDelete(req.params.id);
        if (!emp) return res.status(404).json({ error: 'Employee not found' });
        res.json({ message: 'Employee deleted' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

module.exports = { loginAdmin, getAllEmployees, addEmployee, updateEmployee, deleteEmployee };
