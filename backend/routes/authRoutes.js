const express = require('express');
const router = express.Router();
const { loginEmployee } = require('../controllers/employeeController');

// Define the login route
router.post('/login', loginEmployee);

module.exports = router;
