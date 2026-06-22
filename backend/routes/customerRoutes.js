const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", customerController.register);
router.post("/login", customerController.login);
router.get("/me", authMiddleware, customerController.me);

module.exports = router;
