const express = require('express');
const router = express.Router();
const { loginEmployee, registerEmployee } = require('../controllers/employeeController');

// The login route is defined here
router.post('/login', loginEmployee);

// The register route is also defined here for completeness
router.post('/register', registerEmployee);

module.exports = router;