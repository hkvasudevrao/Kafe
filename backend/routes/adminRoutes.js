const express = require('express');
const router = express.Router();
const { loginAdmin, getAllEmployees, addEmployee, updateEmployee, deleteEmployee } = require('../controllers/adminController');


// Get all employees (for admin dashboard)
router.get('/employees', getAllEmployees);
router.post('/employees', addEmployee);
router.put('/employees/:id', updateEmployee);
router.delete('/employees/:id', deleteEmployee);
router.post('/login', loginAdmin);

module.exports = router;
